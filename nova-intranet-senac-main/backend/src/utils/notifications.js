import { newId } from './id.js';
import logger from './logger.js';

const BRASILIA_NOW_SQL = `CAST(SYSUTCDATETIME() AT TIME ZONE 'UTC' AT TIME ZONE 'E. South America Standard Time' AS DATETIME2)`;

export async function createNotification(db, { title, body = null, type = 'news', icon = 'Bell' }) {
  const id = newId();
  await db.query(
    `INSERT INTO notifications (id, title, body, type, icon, created_at)
     VALUES (?, ?, ?, ?, ?, ${BRASILIA_NOW_SQL})`,
    [id, title, body, type, icon]
  );
  return id;
}

export async function createNotificationSafe(db, notification) {
  try {
    return await createNotification(db, notification);
  } catch (err) {
    logger.error({ err, notification }, 'notification create error');
    return null;
  }
}
