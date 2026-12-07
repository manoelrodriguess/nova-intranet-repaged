import { db } from '../config/db.js';
import logger from '../utils/logger.js';

function formatStoredFortalezaDate(value) {
  if (!value) return value;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const pad = (part, size = 2) => String(part).padStart(size, '0');
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}T${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())}.${pad(date.getUTCMilliseconds(), 3)}-03:00`;
}

function translateFieldNames(body) {
  if (!body) return body;
  const labels = {
    sector_name: 'setor',
    name: 'nome completo',
    email: 'e-mail',
    cargo: 'cargo',
    chapa: 'chapa',
    role: 'tipo de acesso',
    is_active: 'situação',
  };
  return Object.entries(labels).reduce(
    (text, [technicalName, label]) => text.replace(new RegExp(`\\b${technicalName}\\b`, 'g'), label),
    body,
  );
}

export async function listNotifications(req, res) {
  const audienceFilter = req.user?.role === 'admin' ? '' : 'AND admin_only = 0';
  res.set('Cache-Control', 'private, no-store');
  try {
    const [notifications] = await db.query(
      `SELECT id, title, body, type, icon, created_at
         FROM notifications
        WHERE title NOT IN (
          'Novo documento: Guia de TI 2025',
          'Manual de RH foi atualizado',
          'Ramal da GTI alterado: 3456',
          'Novidade: Novo portal de compras'
        )
        ${audienceFilter}
        ORDER BY created_at DESC
        LIMIT 20`
    );

    return res.json({
      ok: true,
      data: notifications.map((notification) => ({
        ...notification,
        body: translateFieldNames(notification.body),
        created_at: formatStoredFortalezaDate(notification.created_at),
      })),
    });
  } catch (err) {
    logger.error({ err }, 'listNotifications error');
    return res.status(500).json({ message: 'Erro ao carregar notificacoes' });
  }
}
