import { z } from 'zod';
import { db } from '../config/db.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken, signPasswordResetToken, verifyPasswordResetToken } from '../config/jwt.js';
import { verifyPassword, hashPassword } from '../utils/password.js';
import logger from '../utils/logger.js';
import { newId } from '../utils/id.js';

const BRASILIA_NOW_SQL = `CAST(SYSUTCDATETIME() AT TIME ZONE 'UTC' AT TIME ZONE 'E. South America Standard Time' AS DATETIME2)`;

const loginSchema = z.object({
  chapa: z.string().optional().or(z.literal('')),
  email: z.string().optional().or(z.literal('')),
  password: z.string().min(1),
});

const forgotPasswordSchema = z.object({
  identifier: z.string().trim().min(1, 'Informe e-mail ou chapa'),
});

const resetPasswordSchema = z.object({
  token: z.string().min(1),
  newPassword: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres'),
});

function getRefreshExpiryDate() {
  return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
}

async function persistRefreshSession({ chapa, refreshToken }) {
  await db.query(
    `INSERT INTO refresh_tokens (id, user_id, token_hash, expires_at, revoked_at, created_at)
     VALUES (?, ?, HASHBYTES('SHA2_256', CONVERT(VARCHAR(MAX), ?)), ?, NULL, ${BRASILIA_NOW_SQL})`,
    [newId(), chapa, refreshToken, getRefreshExpiryDate()]
  );
}

async function revokeRefreshSession(refreshToken) {
  await db.query(
    `UPDATE refresh_tokens
     SET revoked_at = ${BRASILIA_NOW_SQL}
     WHERE token_hash = HASHBYTES('SHA2_256', CONVERT(VARCHAR(MAX), ?)) AND revoked_at IS NULL`,
    [refreshToken]
  );
}

async function registerLoginAccess({ chapa, req }) {
  await db.query(
    `INSERT INTO access_logs (id, chapa, event_type, user_agent, login_at, logout_at)
     VALUES (?, ?, 'session', ?, ${BRASILIA_NOW_SQL}, NULL)`,
    [newId(), chapa, req.headers['user-agent'] || null]
  );
}

async function registerLogoutAccess(chapa) {
  await db.query(
    `WITH latest_open_session AS (
       SELECT TOP 1 id
       FROM access_logs
     WHERE chapa = ? AND logout_at IS NULL
       ORDER BY login_at DESC
     )
     UPDATE access_logs
     SET logout_at = ${BRASILIA_NOW_SQL}
     WHERE id IN (SELECT id FROM latest_open_session)`,
    [chapa]
  );
}

async function findUser(identifier) {
  try {
    const [rows] = await db.query(
      `SELECT TOP 1 chapa, email, nome AS name, senha AS password_hash, unidade AS sector_id, is_admin
       FROM Colaborador
       WHERE (chapa = ? OR email = ?)`,
      [identifier, identifier]
    );
    return rows || [];
  } catch (err) {
    logger.error({ err, identifier }, 'findUser error');
    return [];
  }
}

async function findUserForPasswordReset(identifier) {
  try {
    const [rows] = await db.query(
      `SELECT TOP 1 chapa, email, nome AS name
       FROM Colaborador
       WHERE (chapa = ? OR email = ?)`,
      [identifier, identifier]
    );
    return rows?.[0] || null;
  } catch (err) {
    logger.error({ err, identifier }, 'findUserForPasswordReset error');
    return null;
  }
}

async function findUserByChapa(chapa) {
  try {
    const [rows] = await db.query(
      `SELECT TOP 1 chapa, email, nome AS name, senha AS password_hash, unidade AS sector_id, is_admin
       FROM Colaborador
       WHERE chapa = ?`,
      [chapa]
    );
    return rows || [];
  } catch (err) {
    logger.error({ err, chapa }, 'findUserByChapa error');
    return [];
  }
}

export async function login(req, res) {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: 'Dados inválidos', issues: parsed.error.issues });
    }

    const { chapa, email, password } = parsed.data;
    const identifier = (chapa || email || '').trim();

    if (!identifier) {
      return res.status(400).json({ message: 'Informe chapa ou email' });
    }

    let rows = await findUser(identifier);
    if (!rows?.[0]) {
      const alt = identifier.endsWith('@local') ? identifier.replace(/@local$/, '') : `${identifier}@local`;
      rows = await findUser(alt);
      logger.info({ identifier, altTried: alt, rowsFound: Array.isArray(rows) ? rows.length : 0 }, 'Auth: lookup fallback result');
    } else {
      logger.info({ identifier, rowsFound: Array.isArray(rows) ? rows.length : 0 }, 'Auth: lookup result');
    }

    const user = rows?.[0];
    if (!user) {
      logger.info({ identifier }, 'Auth: user not found');
      return res.status(401).json({ message: 'Credenciais inválidas' });
    }

    if (!user.password_hash) {
      logger.error({ userChapa: user.chapa }, 'Auth: user has no password hash');
      return res.status(500).json({ message: 'Erro interno do servidor' });
    }

    const ok = await verifyPassword(password, user.password_hash);
    if (!ok) {
      logger.info({ userChapa: user.chapa }, 'Auth: invalid password attempt');
      return res.status(401).json({ message: 'Credenciais inválidas' });
    }

    const role = user.is_admin ? 'admin' : 'user';
    const accessToken = signAccessToken({ chapa: user.chapa, name: user.name, role });
    const refreshToken = signRefreshToken({ chapa: user.chapa });

    await persistRefreshSession({ chapa: user.chapa, refreshToken });

    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/',
    };
    res.cookie('refreshToken', refreshToken, cookieOptions);

    const accessCookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 60 * 1000,
      path: '/',
    };
    res.cookie('accessToken', accessToken, accessCookieOptions);

    try {
      await registerLoginAccess({ chapa: user.chapa, req });
    } catch (logError) {
      logger.warn({ error: logError.message, userChapa: user.chapa }, 'Failed to log login event');
    }

    return res.json({ user: { chapa: user.chapa, name: user.name, role }, accessToken });
  } catch (error) {
    logger.error({ error: error.message, stack: error.stack }, 'Auth: login error');
    return res.status(500).json({ message: process.env.NODE_ENV === 'production' ? 'Erro interno do servidor' : error.message });
  }
}

export async function forgotPassword(req, res) {
  try {
    const parsed = forgotPasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: 'Informe e-mail ou chapa' });
    }

    const identifier = parsed.data.identifier;
    const user = await findUserForPasswordReset(identifier);
    const genericMessage = 'Se o cadastro existir, as instruções para redefinir a senha serão disponibilizadas.';

    if (!user) {
      logger.info({ identifier }, 'Password reset requested for unknown identifier');
      return res.json({ ok: true, message: genericMessage });
    }

    const resetToken = signPasswordResetToken({ chapa: user.chapa });
    const resetUrl = `${req.protocol}://${req.get('host')}/login?resetToken=${encodeURIComponent(resetToken)}`;

    logger.info({ chapa: user.chapa, email: user.email, resetUrl }, 'Password reset token generated');

    const response = { ok: true, message: genericMessage };
    if (process.env.NODE_ENV !== 'production') {
      response.resetToken = resetToken;
      response.resetUrl = resetUrl;
    }

    return res.json(response);
  } catch (error) {
    logger.error({ error: error.message, stack: error.stack }, 'Auth: forgotPassword error');
    return res.status(500).json({ message: 'Erro interno do servidor' });
  }
}

export async function resetPassword(req, res) {
  try {
    const parsed = resetPasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: 'Token ou nova senha inválidos', issues: parsed.error.issues });
    }

    let decoded;
    try {
      decoded = verifyPasswordResetToken(parsed.data.token);
    } catch {
      return res.status(400).json({ message: 'Link de redefinição inválido ou expirado' });
    }

    const chapa = decoded?.chapa;
    if (!chapa) {
      return res.status(400).json({ message: 'Link de redefinição inválido ou expirado' });
    }

    const newHash = await hashPassword(parsed.data.newPassword);
    await db.query(`UPDATE Colaborador SET senha = ? WHERE chapa = ?`, [newHash, chapa]);
    await db.query(
      `UPDATE refresh_tokens
       SET revoked_at = ${BRASILIA_NOW_SQL}
       WHERE user_id = ? AND revoked_at IS NULL`,
      [chapa]
    );

    logger.info({ chapa }, 'Password reset completed');
    return res.json({ ok: true, message: 'Senha redefinida com sucesso' });
  } catch (error) {
    logger.error({ error: error.message, stack: error.stack }, 'Auth: resetPassword error');
    return res.status(500).json({ message: 'Erro interno do servidor' });
  }
}

export async function refresh(req, res) {
  try {
    const refreshToken = req.cookies?.refreshToken;
    if (!refreshToken) {
      return res.status(401).json({ message: 'Refresh token ausente' });
    }

    let decoded;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch {
      return res.status(401).json({ message: 'Refresh token inválido' });
    }

    const userRows = await findUserByChapa(decoded.chapa);
    const user = userRows?.[0];
    if (!user) {
      return res.status(401).json({ message: 'Refresh token inválido' });
    }

    const role = user.is_admin ? 'admin' : 'user';
    const newAccessToken = signAccessToken({ chapa: user.chapa, name: user.name, role });
    const newRefreshToken = signRefreshToken({ chapa: user.chapa });

    await revokeRefreshSession(refreshToken);
    await persistRefreshSession({ chapa: user.chapa, refreshToken: newRefreshToken });

    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/',
    };
    res.cookie('refreshToken', newRefreshToken, cookieOptions);

    const accessCookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 60 * 1000,
      path: '/',
    };
    res.cookie('accessToken', newAccessToken, accessCookieOptions);

    return res.json({ ok: true, user: { chapa: user.chapa, name: user.name, role } });
  } catch (error) {
    logger.error({ error: error.message, stack: error.stack }, 'Auth: refresh error');
    return res.status(500).json({ message: 'Erro interno do servidor' });
  }
}

export async function logout(req, res) {
  try {
    const refreshToken = req.cookies?.refreshToken;
    let decoded = null;

    if (refreshToken) {
      try {
        decoded = verifyRefreshToken(refreshToken);
      } catch {
        decoded = null;
      }
    }

    if (decoded?.chapa) {
      try {
        await registerLogoutAccess(decoded.chapa);
      } catch (logError) {
        logger.warn({ error: logError.message, userChapa: decoded.chapa }, 'Failed to register logout event');
      }
    }

    if (refreshToken) {
      await revokeRefreshSession(refreshToken);
    }

    res.clearCookie('refreshToken', { path: '/' });
    res.clearCookie('accessToken', { path: '/' });
    return res.status(204).send();
  } catch (error) {
    logger.error({ error: error.message, stack: error.stack }, 'Auth: logout error');
    return res.status(500).json({ message: 'Erro interno do servidor' });
  }
}
