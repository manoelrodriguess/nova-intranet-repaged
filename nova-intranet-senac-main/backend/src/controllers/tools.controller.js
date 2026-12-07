import { db } from '../config/db.js';

export async function listTools(req, res) {
  try {
    const { q = '', sectorId, sectorName, type, page, limit, total } = req.query;
    const params = [];
    const where = ["t.is_active = 1", "t.type <> 'DOCUMENT'"];

    if (type) {
      where.push('t.type = ?');
      params.push(type);
    }
    if (sectorId) {
      where.push('(RTRIM(COALESCE(t.unidade_temp, \'\')) = ? OR RTRIM(COALESCE(t.unidade, \'\')) = ?)');
      params.push(sectorId, sectorId);
    }
    if (sectorName) {
      where.push('(RTRIM(COALESCE(t.unidade_temp, \'\')) = ? OR RTRIM(COALESCE(t.unidade, \'\')) = ?)');
      params.push(sectorName, sectorName);
    }
    if (q) {
      where.push('(t.title LIKE ? OR t.description LIKE ? OR d.file_name LIKE ?)');
      params.push(`%${q}%`, `%${q}%`, `%${q}%`);
    }

    const pageNum = Number.isFinite(parseInt(page, 10)) ? parseInt(page, 10) : null;
    const limitNum = Number.isFinite(parseInt(limit, 10)) ? parseInt(limit, 10) : null;
    const usePaging = pageNum && limitNum && pageNum > 0 && limitNum > 0;
    const sqlLimit = usePaging ? 'LIMIT ? OFFSET ?' : 'LIMIT 200';
    const pagingParams = usePaging ? [limitNum, (pageNum - 1) * limitNum] : [];

    if (usePaging) {
      res.setHeader('X-Page', String(pageNum));
      res.setHeader('X-Limit', String(limitNum));
    }

    if (usePaging && String(total) === '1') {
      const [countRows] = await db.query(
        `SELECT COUNT(DISTINCT t.id) AS total
           FROM tools t
           LEFT JOIN documents d ON d.tool_id = t.id AND d.is_active = 1
          WHERE ${where.join(' AND ')}`,
        params
      );
      res.setHeader('X-Total-Count', String(countRows?.[0]?.total ?? 0));
    }

    const [rows] = await db.query(
      `SELECT DISTINCT t.id, t.title, t.description, t.type, t.doc_type, NULL AS icon, NULL AS color, t.url, t.sort_order,
              COALESCE(NULLIF(RTRIM(t.unidade_temp), ''), NULLIF(RTRIM(t.unidade), '')) AS sector_name,
              d.file_name, d.mime_type, d.size_bytes, COALESCE(t.sort_order, 999999) AS effective_sort_order
         FROM tools t
         LEFT JOIN documents d ON d.tool_id = t.id AND d.is_active = 1
        WHERE ${where.join(' AND ')}
        ORDER BY effective_sort_order, t.title ASC, t.id ASC
        ${sqlLimit}`,
      [...params, ...pagingParams]
    );

    return res.json(rows.map(({ effective_sort_order, ...tool }) => tool));
  } catch (err) {
    console.error('[listTools] Error:', err.message);
    return res.status(500).json({ message: 'Erro ao carregar ferramentas' });
  }
}
