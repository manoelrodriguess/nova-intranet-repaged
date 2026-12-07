import { db } from '../config/db.js';

export async function mostAccessed(req, res) {
  const limit = Math.max(1, Math.min(50, Number(req.query.limit || 8)));
  const DEFAULT = [
    'Abrir Chamado',
    'WebMail',
    'Portal RH',
    'MXM - WebManager',
    'SIG',
    'GLC - Fluxos',
    'CRM',
    'Dashboard Corporativo',
  ].slice(0, limit);

  const placeholders = DEFAULT.map(() => '?').join(',');
  const [rows] = await db.query(
    `SELECT id, title, description, NULL AS icon, NULL AS color, url
     FROM tools
     WHERE title IN (${placeholders}) AND is_active = 1`,
    DEFAULT
  );

  const byTitle = Object.fromEntries(rows.map((tool) => [tool.title, tool]));
  return res.json(DEFAULT.map((title) => byTitle[title]).filter(Boolean));
}

export async function click(_req, res) {
  // access_logs registra somente a entrada do usuario no sistema.
  return res.status(204).send();
}
