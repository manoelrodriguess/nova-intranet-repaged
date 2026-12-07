import { db } from '../config/db.js';
import { newId } from '../utils/id.js';
import { auditLog } from '../utils/audit.js';
import logger from '../utils/logger.js';
import { createDocument } from './documents.controller.js';

function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0;
}

function isValidUrl(v) {
  if (!isNonEmptyString(v)) return false;
  if (v.startsWith('#') || v.startsWith('/uploads/') || v.startsWith('/')) return true;
  try {
    const u = new URL(v);
    return ['http:', 'https:'].includes(u.protocol);
  } catch {
    return false;
  }
}

function resolveUnidadeFields(unidadeId, unidadeNome) {
  const trimmedId = isNonEmptyString(unidadeId) ? unidadeId.trim() : null;
  const trimmedName = isNonEmptyString(unidadeNome) ? unidadeNome.trim() : null;

  return {
    unidadeTemp: trimmedName || trimmedId,
    sectorName: trimmedName || trimmedId || null,
  };
}

export async function listTools(req, res) {
  try {
    const limit = Math.min(200, parseInt(req.query.limit || '50', 10));
    const offset = Math.max(0, parseInt(req.query.offset || '0', 10));
    const unidade = req.query.sector ? req.query.sector.trim() : null;

    await auditLog(db, {
      userId: req.user?.chapa || null,
      action: 'read_tools',
      entity: 'tools',
      module: 'Admin Tools',
      actionType: 'READ',
      ip: req.ip || null,
      origin: req.headers['user-agent'] || null,
      meta: { query: req.query }
    });

    const where = ["t.type <> 'DOCUMENT'"];
    const params = [];
    if (unidade) {
      where.push('(RTRIM(COALESCE(t.unidade_temp, \'\')) = ? OR RTRIM(COALESCE(t.unidade, \'\')) = ?)');
      params.push(unidade, unidade);
    }

    const [rows] = await db.query(
      `SELECT t.id, t.title, t.description, t.url, t.type, t.doc_type, NULL AS icon_emoji, NULL AS color, t.is_active, t.created_at, t.sort_order,
              COALESCE(NULLIF(RTRIM(t.unidade_temp), ''), NULLIF(RTRIM(t.unidade), '')) AS sector_name,
              d.file_name, d.mime_type, d.size_bytes
         FROM tools t
         LEFT JOIN documents d ON d.tool_id = t.id AND d.is_active = 1
        WHERE ${where.join(' AND ')}
        ORDER BY COALESCE(t.sort_order, 999999), t.created_at DESC
        LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    const [[{ total }]] = await db.query(
      `SELECT COUNT(1) AS total FROM tools t WHERE ${where.join(' AND ')}`,
      params
    );

    return res.json({ ok: true, data: rows, total, hasMore: offset + rows.length < total });
  } catch (err) {
    logger.error({ err }, 'listTools error');
    return res.status(500).json({ message: 'Internal server error' });
  }
}

export async function getTool(req, res) {
  try {
    await auditLog(db, {
      userId: req.user?.chapa || null,
      action: 'read_tool',
      entity: 'tools',
      entityId: req.params.id,
      module: 'Admin Tools',
      actionType: 'READ',
      ip: req.ip || null,
      origin: req.headers['user-agent'] || null,
    });

    const [rows] = await db.query(
      `SELECT t.id, t.title, t.description, t.url, t.type, t.doc_type, NULL AS icon_emoji, NULL AS color, t.is_active, t.created_at, t.sort_order,
              COALESCE(NULLIF(RTRIM(t.unidade_temp), ''), NULLIF(RTRIM(t.unidade), '')) AS sector_name,
              d.file_name, d.mime_type, d.size_bytes
         FROM tools t
         LEFT JOIN documents d ON d.tool_id = t.id AND d.is_active = 1
        WHERE t.id = ? AND t.type <> 'DOCUMENT'
        LIMIT 1`,
      [req.params.id]
    );

    if (!rows[0]) return res.status(404).json({ message: 'Tool not found' });
    return res.json({ ok: true, data: rows[0] });
  } catch (err) {
    logger.error({ err }, 'getTool error');
    return res.status(500).json({ message: 'Internal server error' });
  }
}

export async function createTool(req, res) {
  try {
    const { title, description, url, type = 'LINK', docType, sector_id, sector_name } = req.body || {};
    if (type === 'DOCUMENT') {
      return createDocument(req, res);
    }
    if (!isNonEmptyString(title) || title.trim().length < 2) return res.status(400).json({ message: 'Invalid title' });

    let finalUrl = isNonEmptyString(url) ? url : '#';
    if (req.file) {
      finalUrl = `/uploads/${req.file.filename}`;
    } else if (url !== undefined && !isValidUrl(url)) {
      return res.status(400).json({ message: 'Invalid url' });
    }

    const id = newId();
    const finalType = ['LINK', 'PHONE'].includes(type) ? type : 'LINK';
    const finalDocType = docType && ['PDF', 'DOC', 'XLS', 'LINK'].includes(docType) ? docType : null;
    const unidadeFields = resolveUnidadeFields(sector_id, sector_name);

    await db.query(
      `INSERT INTO tools (id, title, description, type, doc_type, url, unidade_temp, is_active, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
      [id, title.trim(), description || null, finalType, finalDocType, finalUrl, unidadeFields.unidadeTemp]
    );

    await auditLog(db, {
      userId: req.user.chapa,
      action: 'CREATE_TOOL',
      entity: 'tools',
      entityId: id,
      meta: { title, type: finalType, docType: finalDocType, sector_name: unidadeFields.sectorName }
    });

    return res.status(201).json({ ok: true, data: { id, title: title.trim(), description, url: finalUrl, type: finalType, doc_type: finalDocType, sector_name: unidadeFields.sectorName } });
  } catch (err) {
    logger.error({ err }, 'createTool error');
    return res.status(500).json({ message: 'Internal server error' });
  }
}

export async function updateTool(req, res) {
  try {
    const { title, description, url, is_active, type, docType, sector_id, sector_name } = req.body || {};
    const [currentRows] = await db.query("SELECT id, title, type, url FROM tools WHERE id = ? AND type <> 'DOCUMENT' LIMIT 1", [req.params.id]);
    const current = currentRows[0];
    if (!current) return res.status(404).json({ message: 'Tool not found' });

    const updates = [];
    const params = [];
    let finalUrl = current.url;
    let finalType = current.type;

    if (title !== undefined) {
      if (!isNonEmptyString(title) || title.trim().length < 2) return res.status(400).json({ message: 'Invalid title' });
      updates.push('title = ?'); params.push(title.trim());
    }
    if (description !== undefined) { updates.push('description = ?'); params.push(description || null); }
    if (req.file) {
      finalUrl = `/uploads/${req.file.filename}`;
      updates.push('url = ?'); params.push(finalUrl);
    } else if (url !== undefined) {
      if (!isValidUrl(url)) return res.status(400).json({ message: 'Invalid url' });
      finalUrl = url;
      updates.push('url = ?'); params.push(finalUrl);
    }
    if (is_active !== undefined) { updates.push('is_active = ?'); params.push(is_active ? 1 : 0); }
    if (type !== undefined) {
      if (type === 'DOCUMENT') return res.status(400).json({ message: 'Use /admin/documents para gerenciar documentos' });
      finalType = ['LINK', 'PHONE'].includes(type) ? type : 'LINK';
      updates.push('type = ?'); params.push(finalType);
    }
    if (docType !== undefined) {
      const finalDocType = ['PDF', 'DOC', 'XLS', 'LINK'].includes(docType) ? docType : null;
      updates.push('doc_type = ?'); params.push(finalDocType);
    }
    if (sector_id !== undefined || sector_name !== undefined) {
      const unidadeFields = resolveUnidadeFields(sector_id, sector_name);
      updates.push('unidade_temp = ?'); params.push(unidadeFields.unidadeTemp);
    }

    if (updates.length === 0 && !req.file) return res.status(400).json({ message: 'Nothing to update' });
    await db.query(`UPDATE tools SET ${updates.join(', ')} WHERE id = ?`, [...params, req.params.id]);

    await auditLog(db, { userId: req.user.chapa, action: 'UPDATE_TOOL', entity: 'tools', entityId: req.params.id, meta: { changes: updates } });

    return res.json({ ok: true, data: { url: finalUrl } });
  } catch (err) {
    logger.error({ err }, 'updateTool error');
    return res.status(500).json({ message: 'Internal server error' });
  }
}

export async function deleteTool(req, res) {
  try {
    await db.query(
      `SET XACT_ABORT ON;
       BEGIN TRANSACTION;
       DELETE FROM tools
        WHERE id = ? AND NOT EXISTS (SELECT 1 FROM documents WHERE tool_id = tools.id);
       UPDATE tools SET is_active = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ?;
       UPDATE documents
          SET is_active = 0, hidden_by = ?, hidden_at = SYSUTCDATETIME(), updated_at = CURRENT_TIMESTAMP
        WHERE tool_id = ? AND hidden_at IS NULL;
       COMMIT TRANSACTION;`,
      [req.params.id, req.params.id, req.user.chapa, req.params.id]
    );
    await auditLog(db, { userId: req.user.chapa, action: 'DELETE_TOOL', entity: 'tools', entityId: req.params.id });
    return res.status(204).send();
  } catch (err) {
    logger.error({ err }, 'deleteTool error');
    return res.status(500).json({ message: 'Internal server error' });
  }
}

export { isNonEmptyString, isValidUrl };
