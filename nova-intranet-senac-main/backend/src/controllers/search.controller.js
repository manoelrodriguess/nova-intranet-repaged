import { db } from '../config/db.js';

export async function search(req, res) {
  const q = (req.query.q || '').toString().trim();
  const limit = Math.min(100, parseInt(req.query.limit || '50', 10));
  const offset = Math.max(0, parseInt(req.query.offset || '0', 10));
  if (!q) return res.json({ ok: true, data: [], total: 0, hasMore: false });

  
  const likePattern = `%${q}%`;

  
  const toolsSql = `SELECT t.id, t.title, t.description, t.url, 'tool' AS type, 0 AS score
                      FROM tools t
                     WHERE (t.title LIKE ? OR t.description LIKE ?)
                       AND t.is_active = 1
                       AND t.type <> 'DOCUMENT'
                       AND t.title NOT LIKE 'categoria-________-____-____-____-____________'`;
  const toolsParams = [likePattern, likePattern];

  const [toolRows] = await db.query(toolsSql, toolsParams);

  
  const docsSql = `SELECT d.id, COALESCE(d.title, d.file_name) AS title, d.file_url AS url, 'document' AS type, 0 AS score
                     FROM documents d
                     JOIN tools t ON t.id = d.tool_id
                    WHERE (d.title LIKE ? OR d.description LIKE ? OR d.file_name LIKE ?)
                      AND d.is_active = 1
                      AND t.is_active = 1`;
  const docsParams = [likePattern, likePattern, likePattern];

  const [docRows] = await db.query(docsSql, docsParams);

  const combined = [
    ...toolRows.map(r => ({ id: r.id, title: r.title, description: r.description, url: r.url, type: r.type, score: r.score })),
    ...docRows.map(r => ({ id: r.id, title: r.title, url: r.url, type: r.type, score: r.score })),
  ];

  combined.sort((a, b) => (b.score || 0) - (a.score || 0) || a.title.localeCompare(b.title));

  const total = combined.length;
  const page = combined.slice(offset, offset + limit);
  const hasMore = offset + page.length < total;

  return res.json({ ok: true, data: page, total, hasMore });
}
