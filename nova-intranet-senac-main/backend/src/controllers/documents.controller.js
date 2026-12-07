import { db } from '../config/db.js';
import { newId } from '../utils/id.js';
import { auditLog } from '../utils/audit.js';
import { createNotificationSafe } from '../utils/notifications.js';
import logger from '../utils/logger.js';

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

function normalizeDocType(docType) {
  return ['PDF', 'DOC', 'XLS', 'LINK'].includes(docType) ? docType : null;
}

function resolveDocumentUrl(req, url) {
  if (req.file) return `/uploads/${req.file.filename}`;
  if (url !== undefined && isNonEmptyString(url)) return url.trim();
  return '#';
}

async function findOrCreateParentTool({ toolId, sectorName }) {
  const trimmedToolId = isNonEmptyString(toolId) ? toolId.trim() : null;
  if (trimmedToolId) {
    const [rows] = await db.query("SELECT id, title FROM tools WHERE id = ? AND type <> 'DOCUMENT' AND is_active = 1 LIMIT 1", [trimmedToolId]);
    if (rows[0]) return rows[0];
  }

  const trimmedSector = isNonEmptyString(sectorName) ? sectorName.trim() : 'Documentos';
  const [rows] = await db.query(
    `SELECT id, title
       FROM tools
      WHERE title = ?
        AND type <> 'DOCUMENT'
        AND is_active = 1
      LIMIT 1`,
    [trimmedSector]
  );
  if (rows[0]) return rows[0];

  const id = newId();
  await db.query(
    `INSERT INTO tools (id, title, description, type, url, unidade_temp, is_active, created_at, updated_at)
     VALUES (?, ?, ?, 'LINK', '#', ?, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
    [id, trimmedSector, `Card de documentos: ${trimmedSector}`, trimmedSector]
  );
  return { id, title: trimmedSector };
}

function mapDocumentRow(row, editable = false) {
  return {
    id: row.id,
    tool_id: row.tool_id,
    title: row.title,
    description: row.description,
    url: row.url,
    type: 'DOCUMENT',
    doc_type: row.doc_type,
    sector_name: row.sector_name,
    file_name: row.file_name,
    mime_type: row.mime_type,
    size_bytes: row.size_bytes,
    is_active: row.is_active,
    created_at: row.created_at,
    ...(editable ? { __isEditable: true } : {}),
  };
}

async function queryDocuments({ sector, q, limit = 200, offset = 0 }) {
  const where = ['d.is_active = 1', 't.is_active = 1'];
  const params = [];

  if (/^categoria-[0-9a-f-]{36}$/i.test(sector)) {
    where.push('RTRIM(t.title) = ?');
    params.push(sector);
  } else if (sector) {
    where.push(`(
      RTRIM(COALESCE(t.title, '')) = ?
      OR RTRIM(COALESCE(t.unidade_temp, '')) = ?
      OR RTRIM(COALESCE(t.unidade, '')) = ?
    )`);
    params.push(sector, sector, sector);
  }
  if (q) {
    where.push('(d.title LIKE ? OR d.description LIKE ? OR d.file_name LIKE ?)');
    params.push(`%${q}%`, `%${q}%`, `%${q}%`);
  }

  const whereSql = where.length ? where.join(' AND ') : '1=1';
  const [rows] = await db.query(
    `SELECT d.id,
            d.tool_id,
            COALESCE(NULLIF(RTRIM(d.title), ''), NULLIF(RTRIM(d.file_name), ''), t.title) AS title,
            d.description,
            d.file_url AS url,
            d.doc_type,
            d.file_name,
            d.mime_type,
            d.size_bytes,
            d.is_active,
            d.created_at,
            COALESCE(NULLIF(RTRIM(t.title), ''), NULLIF(RTRIM(t.unidade_temp), ''), NULLIF(RTRIM(t.unidade), '')) AS sector_name
       FROM documents d
       JOIN tools t ON t.id = d.tool_id
      WHERE ${whereSql}
      ORDER BY COALESCE(d.sort_order, 999999), d.created_at DESC
      LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );

  return rows;
}

export async function listDocuments(req, res) {
  try {
    const sector = (req.query.sector || req.query.sectorName || '').toString().trim();
    const q = (req.query.q || '').toString().trim();
    const rows = await queryDocuments({ sector, q });
    return res.json(rows.map((row) => mapDocumentRow(row)));
  } catch (err) {
    logger.error({ err }, 'listDocuments error');
    return res.status(500).json({ message: 'Erro ao carregar documentos' });
  }
}

export async function adminListDocuments(req, res) {
  try {
    const limit = Math.min(200, parseInt(req.query.limit || '200', 10));
    const offset = Math.max(0, parseInt(req.query.offset || '0', 10));
    const sector = (req.query.sector || req.query.sectorName || '').toString().trim();
    const q = (req.query.q || '').toString().trim();

    await auditLog(db, {
      userId: req.user?.chapa || null,
      action: 'read_documents',
      entity: 'documents',
      module: 'Admin Documents',
      actionType: 'READ',
      ip: req.ip || null,
      origin: req.headers['user-agent'] || null,
      meta: { query: req.query },
    });

    const rows = await queryDocuments({ sector, q, limit, offset });
    return res.json({ ok: true, data: rows.map((row) => mapDocumentRow(row, true)), total: rows.length, hasMore: false });
  } catch (err) {
    logger.error({ err }, 'adminListDocuments error');
    return res.status(500).json({ message: 'Internal server error' });
  }
}

export async function createDocument(req, res) {
  try {
    const { title, description, url, docType, tool_id, sector_name } = req.body || {};
    if (!isNonEmptyString(title) || title.trim().length < 2) {
      return res.status(400).json({ message: 'Invalid title' });
    }

    const finalDocType = normalizeDocType(docType) || 'PDF';
    const finalUrl = resolveDocumentUrl(req, url);
    if (!req.file && finalDocType === 'LINK' && !isValidUrl(finalUrl)) {
      return res.status(400).json({ message: 'Invalid url' });
    }

    const parent = await findOrCreateParentTool({ toolId: tool_id, sectorName: sector_name });
    const id = newId();
    await db.query(
      `INSERT INTO documents
        (id, tool_id, title, description, doc_type, file_url, file_name, mime_type, size_bytes, sort_order, is_active, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
      [
        id,
        parent.id,
        title.trim(),
        description || null,
        finalDocType,
        finalUrl,
        req.file?.originalname || title.trim(),
        req.file?.mimetype || null,
        req.file?.size || null,
      ]
    );

    await auditLog(db, {
      userId: req.user?.chapa || null,
      action: 'CREATE_DOCUMENT',
      entity: 'documents',
      entityId: id,
      meta: { title: title.trim(), tool_id: parent.id, sector_name: parent.title, docType: finalDocType },
    });

    await createNotificationSafe(db, {
      title: `Novo documento: ${title.trim()}`,
      body: parent.title ? `Publicado em ${parent.title}.` : 'Novo documento publicado no sistema.',
      type: 'document',
      icon: 'FileText',
    });

    return res.status(201).json({
      ok: true,
      data: {
        id,
        tool_id: parent.id,
        title: title.trim(),
        description: description || null,
        url: finalUrl,
        type: 'DOCUMENT',
        doc_type: finalDocType,
        sector_name: parent.title,
      },
    });
  } catch (err) {
    logger.error({ err }, 'createDocument error');
    return res.status(500).json({ message: 'Internal server error' });
  }
}

export async function updateDocument(req, res) {
  try {
    const { title, description, url, is_active, docType, tool_id, sector_name } = req.body || {};
    const [currentRows] = await db.query(
      `SELECT d.id, d.title, d.file_url, d.doc_type, t.title AS sector_name
         FROM documents d
         JOIN tools t ON t.id = d.tool_id
        WHERE d.id = ? AND d.hidden_at IS NULL
        LIMIT 1`,
      [req.params.id]
    );
    const current = currentRows[0];
    if (!current) return res.status(404).json({ message: 'Document not found' });

    const updates = [];
    const params = [];
    let finalUrl = current.file_url;
    let finalDocType = current.doc_type;
    let finalSectorName = current.sector_name;

    if (title !== undefined) {
      if (!isNonEmptyString(title) || title.trim().length < 2) return res.status(400).json({ message: 'Invalid title' });
      updates.push('title = ?'); params.push(title.trim());
    }
    if (description !== undefined) { updates.push('description = ?'); params.push(description || null); }
    if (docType !== undefined) {
      finalDocType = normalizeDocType(docType);
      updates.push('doc_type = ?'); params.push(finalDocType);
    }
    if (req.file) {
      finalUrl = `/uploads/${req.file.filename}`;
      updates.push('file_url = ?'); params.push(finalUrl);
      updates.push('file_name = ?'); params.push(req.file.originalname);
      updates.push('mime_type = ?'); params.push(req.file.mimetype);
      updates.push('size_bytes = ?'); params.push(req.file.size);
    } else if (url !== undefined) {
      if (!isValidUrl(url)) return res.status(400).json({ message: 'Invalid url' });
      finalUrl = url;
      updates.push('file_url = ?'); params.push(finalUrl);
    }
    if (is_active !== undefined) { updates.push('is_active = ?'); params.push(is_active ? 1 : 0); }
    if (tool_id !== undefined || sector_name !== undefined) {
      const parent = await findOrCreateParentTool({ toolId: tool_id, sectorName: sector_name });
      finalSectorName = parent.title;
      updates.push('tool_id = ?'); params.push(parent.id);
    }

    if (updates.length === 0) return res.status(400).json({ message: 'Nothing to update' });
    await db.query(`UPDATE documents SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND hidden_at IS NULL`, [...params, req.params.id]);

    await auditLog(db, {
      userId: req.user?.chapa || null,
      action: 'UPDATE_DOCUMENT',
      entity: 'documents',
      entityId: req.params.id,
      meta: { changes: updates },
    });

    await createNotificationSafe(db, {
      title: `Documento atualizado: ${title?.trim() || current.title}`,
      body: req.file ? 'Arquivo do documento atualizado.' : 'Informacoes do documento atualizadas.',
      type: 'update',
      icon: 'Zap',
    });

    return res.json({ ok: true, data: { id: req.params.id, url: finalUrl, doc_type: finalDocType, sector_name: finalSectorName } });
  } catch (err) {
    logger.error({ err }, 'updateDocument error');
    return res.status(500).json({ message: 'Internal server error' });
  }
}

export async function deleteDocument(req, res) {
  try {
    const [hidden] = await db.query(
      `UPDATE documents
          SET is_active = 0, hidden_by = ?, hidden_at = SYSUTCDATETIME(), updated_at = CURRENT_TIMESTAMP
          OUTPUT INSERTED.id, DELETED.is_active
        WHERE id = ? AND hidden_at IS NULL`,
      [req.user.chapa, req.params.id]
    );
    if (!hidden.length) return res.status(204).send();
    await auditLog(db, {
      userId: req.user?.chapa || null,
      action: 'DELETE_DOCUMENT',
      entity: 'documents',
      entityId: req.params.id,
      module: 'Documentos',
      actionType: 'DELETE',
      ip: req.ip || null,
      targetField: 'is_active',
      beforeValue: hidden[0].is_active ? 'Ativo' : 'Oculto',
      afterValue: 'Oculto',
    });
    return res.status(204).send();
  } catch (err) {
    logger.error({ err }, 'deleteDocument error');
    return res.status(500).json({ message: 'Internal server error' });
  }
}
