import { db } from '../config/db.js';
import logger from '../utils/logger.js';
import { auditLog } from '../utils/audit.js';

const BRASILIA_NOW_SQL = `CAST(SYSUTCDATETIME() AT TIME ZONE 'UTC' AT TIME ZONE 'E. South America Standard Time' AS DATETIME2)`;

function formatStoredBrasiliaDate(value) {
  if (!value) return value;

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  const pad = (part, size = 2) => String(part).padStart(size, '0');

  return [
    date.getUTCFullYear(),
    pad(date.getUTCMonth() + 1),
    pad(date.getUTCDate()),
  ].join('-') + 'T' + [
    pad(date.getUTCHours()),
    pad(date.getUTCMinutes()),
    pad(date.getUTCSeconds()),
  ].join(':') + `.${pad(date.getUTCMilliseconds(), 3)}-03:00`;
}

export async function getMe(req, res) {
  try {
    const chapa = req.user?.chapa;
    
    if (!chapa) {
      return res.status(401).json({ message: 'Usuário não autenticado' });
    }
    
    const [rows] = await db.query(
      `SELECT TOP 1
              chapa AS id,
              chapa,
              email,
              nome AS name,
              cargo,
              is_admin,
              unidade AS sector_name,
              situacao
       FROM Colaborador
       WHERE chapa = ?`,
      [chapa]
    );
    
    const user = rows?.[0];
    
    if (!user) {
      return res.status(404).json({ message: 'Usuário não encontrado' });
    }
    
    return res.json({
      ok: true,
      data: {
        ...user,
        role: user.is_admin ? 'admin' : 'user',
        is_active: !user.situacao || String(user.situacao).trim().toLowerCase() === 'ativo',
      },
    });
  } catch (err) {
    logger.error({ err, chapa: req.user?.chapa }, 'getMe error');
    return res.status(500).json({ message: 'Erro ao buscar usuário', error: err.message });
  }
}

export async function updateMe(req, res) {
  try {
    const chapa = req.user?.chapa;
    if (!chapa) return res.status(401).json({ message: 'Usuário não autenticado' });

    const allowedFields = {
      name: 'nome',
      email: 'email',
      cargo: 'cargo',
      sector_name: 'unidade',
    };
    const updates = [];
    const params = [];

    for (const [field, column] of Object.entries(allowedFields)) {
      if (req.body?.[field] === undefined) continue;
      const value = String(req.body[field] ?? '').trim();
      if (field === 'name' && !value) {
        return res.status(400).json({ message: 'O nome não pode ficar vazio' });
      }
      if (field === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        return res.status(400).json({ message: 'Informe um e-mail válido' });
      }
      updates.push(`${column} = ?`);
      params.push(value || null);
    }

    if (!updates.length) return res.status(400).json({ message: 'Nenhum campo válido para atualizar' });

    const changedFields = Object.keys(allowedFields).filter((field) => req.body?.[field] !== undefined);
    params.push(chapa);
    await db.query(`UPDATE Colaborador SET ${updates.join(', ')} WHERE chapa = ?`, params);
    await auditLog(db, {
      userId: chapa,
      action: 'UPDATE_PROFILE',
      entity: 'profile',
      entityId: chapa,
      module: 'Perfil',
      actionType: 'UPDATE',
      targetField: changedFields.join(', '),
      ip: req.ip || null,
      origin: req.headers['user-agent'] || null,
    });
    return getMe(req, res);
  } catch (err) {
    logger.error({ err, chapa: req.user?.chapa }, 'updateMe error');
    return res.status(500).json({ message: 'Erro ao atualizar perfil', error: err.message });
  }
}

export async function listSessions(req, res) {
  try {
    const chapa = req.user?.chapa;
    
    if (!chapa) {
      return res.status(401).json({ message: 'Usuário não autenticado' });
    }

    // Verify user exists
    const [userRows] = await db.query(
      `SELECT TOP 1 chapa FROM Colaborador WHERE chapa = ?`,
      [chapa]
    );
    
    if (!userRows?.[0]) {
      return res.status(404).json({ message: 'Usuário não encontrado' });
    }

    const [rows] = await db.query(
      `SELECT id, created_at, expires_at, revoked_at
       FROM refresh_tokens
       WHERE user_id = ?
       ORDER BY CASE WHEN revoked_at IS NULL THEN 0 ELSE 1 END, created_at DESC`,
      [chapa]
    );

    const sessions = (rows || []).map((session) => ({
      ...session,
      created_at: formatStoredBrasiliaDate(session.created_at),
      revoked_at: formatStoredBrasiliaDate(session.revoked_at),
    }));

    return res.json({ ok: true, data: sessions });
  } catch (err) {
    logger.error({ err, chapa: req.user?.chapa }, 'listSessions error');
    return res.status(500).json({ message: 'Erro ao listar sessões', error: err.message });
  }
}

export async function revokeSession(req, res) {
  try {
    const chapa = req.user?.chapa;
    const sessionId = req.params.id;
    
    if (!chapa) {
      return res.status(401).json({ message: 'Usuário não autenticado' });
    }

    // Verify user exists
    const [userRows] = await db.query(
      `SELECT TOP 1 chapa FROM Colaborador WHERE chapa = ?`,
      [chapa]
    );
    
    if (!userRows?.[0]) {
      return res.status(404).json({ message: 'Usuário não encontrado' });
    }

    await db.query(
      `UPDATE refresh_tokens SET revoked_at = ${BRASILIA_NOW_SQL} 
       WHERE id = ? AND user_id = ?`,
      [sessionId, chapa]
    );
    return res.status(204).send();
  } catch (err) {
    logger.error({ err, chapa: req.user?.chapa, sessionId: req.params.id }, 'revokeSession error');
    return res.status(500).json({ message: 'Erro ao revogar sessão', error: err.message });
  }
}

import { verifyPassword, hashPassword } from '../utils/password.js';

export async function updatePassword(req, res) {
  try {
    const chapa = req.user?.chapa;
    const { currentPassword, newPassword } = req.body || {};

    if (!currentPassword || !newPassword || typeof newPassword !== 'string' || newPassword.length < 6) {
      return res.status(400).json({ message: 'Senha inválida. A nova senha deve ter pelo menos 6 caracteres.' });
    }

    const [rows] = await db.query(`SELECT TOP 1 chapa, senha AS password_hash FROM Colaborador WHERE chapa = ?`, [chapa]);
    const user = rows && rows[0];
    if (!user) return res.status(404).json({ message: 'Usuário não encontrado' });

    const ok = await verifyPassword(currentPassword, user.password_hash);
    if (!ok) return res.status(401).json({ message: 'Senha atual incorreta' });

    const newHash = await hashPassword(newPassword);
    await db.query(`UPDATE Colaborador SET senha = ? WHERE chapa = ?`, [newHash, chapa]);

    return res.status(204).send();
  } catch (error) {
    logger.error({ error: error.message, stack: error.stack, userId: req.user?.id }, 'Me: updatePassword error');
    return res.status(500).json({ message: 'Erro interno do servidor' });
  }
}
