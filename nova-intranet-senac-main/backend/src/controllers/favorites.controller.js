import { db } from '../config/db.js';
import { newId } from '../utils/id.js';
import { isValidUlid } from '../utils/validators.js';
import { auditLog } from '../utils/audit.js';
import logger from '../utils/logger.js';

function invalidToolId(res) {
  return res.status(400).json({ ok: false, message: 'toolId inválido' });
}

export async function listFavorites(req, res) {
  const userId = req.user.chapa;

  await auditLog(db, {
    userId,
    action: 'read_favorites',
    entity: 'favorites',
    module: 'Favorites',
    actionType: 'READ',
    ip: req.ip || null,
    origin: req.headers['user-agent'] || null,
  });

  const [rows] = await db.query(
    `SELECT t.id, t.title, t.description, NULL AS icon, NULL AS color, t.url
     FROM favorites f
     JOIN tools t ON t.id = f.tool_id
     WHERE f.user_id = ?
     ORDER BY f.created_at DESC`,
    [userId]
  );

  return res.status(200).json({ ok: true, data: rows });
}

export async function addFavorite(req, res) {
  try {
    const userId = req.user.chapa;
    const toolId = req.params.toolId;

    if (!isValidUlid(toolId)) return invalidToolId(res);

    const id = newId();

    // Keep idempotent behavior without masking unknown errors
    try {
      await db.query(
        `INSERT INTO favorites (id, user_id, tool_id)
         VALUES (?, ?, ?)`,
        [id, userId, toolId]
      );

      await auditLog(db, {
        userId,
        action: 'favorite_added',
        entity: 'tool',
        entityId: toolId,
        module: 'Favorites',
        actionType: 'CREATE',
        ip: req.ip || null,
        origin: req.headers['user-agent'] || null,
        meta: { via: 'add' },
      });
    } catch (err) {
      // Duplicate favorite -> treat as ok (idempotent)
      if (err && err.code === 'ER_DUP_ENTRY') {
        return res.status(201).json({ ok: true });
      }
      throw err;
    }

    return res.status(201).json({ ok: true });
  } catch (err) {
    logger.error({ err }, 'addFavorite error');
    return res.status(500).json({ ok: false, message: 'Erro ao adicionar favorito' });
  }
}

export async function removeFavorite(req, res) {
  try {
    const userId = req.user.chapa;
    const toolId = req.params.toolId;

    if (!isValidUlid(toolId)) return invalidToolId(res);

    const [result] = await db.query(
      `DELETE FROM favorites WHERE user_id = ? AND tool_id = ?`,
      [userId, toolId]
    );

    if (result?.affectedRows) {
      await auditLog(db, {
        userId,
        action: 'favorite_removed',
        entity: 'tool',
        entityId: toolId,
        module: 'Favorites',
        actionType: 'DELETE',
        ip: req.ip || null,
        origin: req.headers['user-agent'] || null,
        meta: { via: 'remove' },
      });
    }

    // Keep compatibility: 204 No Content
    return res.status(204).send();
  } catch (err) {
    logger.error({ err }, 'removeFavorite error');
    return res.status(500).json({ ok: false, message: 'Erro ao remover favorito' });
  }
}

export async function toggleFavorite(req, res) {
  const userId = req.user?.chapa;
  const toolId = req.params.toolId;

  console.log('[toggleFavorite] START - userId:', userId, 'toolId:', toolId);
  logger.info('[toggleFavorite] START userId:', userId, 'toolId:', toolId);

  try {
    if (!userId) {
      logger.warn('[toggleFavorite] userId is missing!');
      return res.status(401).json({ ok: false, message: 'Usuário não autenticado' });
    }

    if (!isValidUlid(toolId)) {
      logger.warn('[toggleFavorite] toolId inválido:', toolId);
      return invalidToolId(res);
    }

    logger.info('[toggleFavorite] Checking for existing favorite...');
    const [rows] = await db.query(
      `SELECT id FROM favorites WHERE user_id = ? AND tool_id = ? LIMIT 1`,
      [userId, toolId]
    );
    logger.info('[toggleFavorite] Query result:', { rowCount: rows?.length, rows });

    if (rows && rows.length > 0) {
      logger.info('[toggleFavorite] Found existing favorite, removing...');
      const deleteRes = await db.query(`DELETE FROM favorites WHERE id = ?`, [rows[0].id]);
      logger.info('[toggleFavorite] Delete result:', deleteRes);

      await auditLog(db, {
        userId,
        action: 'favorite_removed',
        entity: 'tool',
        entityId: toolId,
        module: 'Favorites',
        actionType: 'DELETE',
        ip: req.ip || null,
        origin: req.headers['user-agent'] || null,
        meta: { via: 'toggle' },
      });

      logger.info('[toggleFavorite] Successfully removed favorite');
      return res.status(200).json({ ok: true, action: 'removed' });
    }

    logger.info('[toggleFavorite] Favorite not found, adding new...');
    const id = newId();
    logger.info('[toggleFavorite] Generated ID:', id);

    const insertRes = await db.query(
      `INSERT INTO favorites (id, user_id, tool_id)
       VALUES (?, ?, ?)`,
      [id, userId, toolId]
    );
    logger.info('[toggleFavorite] Insert result:', insertRes);

    await auditLog(db, {
      userId,
      action: 'favorite_added',
      entity: 'tool',
      entityId: toolId,
      module: 'Favorites',
      actionType: 'CREATE',
      ip: req.ip || null,
      origin: req.headers['user-agent'] || null,
      meta: { via: 'toggle' },
    });

    logger.info('[toggleFavorite] Successfully added favorite');
    return res.status(200).json({ ok: true, action: 'added' });
  } catch (err) {
    logger.error({ 
      err, 
      message: err.message, 
      code: err.code, 
      stack: err.stack 
    }, 'toggleFavorite error');
    console.error('[toggleFavorite] ERROR:', err);
    return res.status(500).json({ ok: false, message: 'Erro ao alternar favorito', error: err.message });
  }
}
