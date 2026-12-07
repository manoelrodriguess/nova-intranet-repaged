import { newId } from './id.js';
import logger from './logger.js';
import { createNotificationSafe } from './notifications.js';

const BRASILIA_NOW_SQL = `CAST(SYSUTCDATETIME() AT TIME ZONE 'UTC' AT TIME ZONE 'E. South America Standard Time' AS DATETIME2)`;

/**
 * Best-effort audit logger (never throws).
 * @param {import('mssql').Pool} db
 * @param {{userId:string, action:string, entity:string, entityId?:string|null, meta?:any}} payload
 */
export async function auditLog(db, {
  userId,
  action,
  entity,
  entityId = null,
  module = null,
  actionType = 'OTHER',
  targetField = null,
  beforeValue = null,
  afterValue = null,
  ip = null,
  origin = null,
  meta = null,
}) {
  try {
    const id = newId();
    const metaJson = meta === null || meta === undefined ? null : JSON.stringify(meta);

    await db.query(
      `INSERT INTO audit_logs (id, user_id, action, entity, entity_id, module, action_type, target_field, before_value, after_value, ip, origin, meta, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ${BRASILIA_NOW_SQL})`,
      [id, userId, action, entity, entityId, module, actionType, targetField, beforeValue, afterValue, ip, origin, metaJson]
    );

    const normalizedAction = `${actionType || ''} ${action || ''}`.toUpperCase();
    const mutation = ['CREATE', 'UPDATE', 'DELETE'].find((kind) => normalizedAction.includes(kind));
    const entityKey = String(entity || '').toLowerCase();
    if (mutation && !['documents', 'ramais'].includes(entityKey)) {
      const verbs = { CREATE: 'Adição', UPDATE: 'Atualização', DELETE: 'Exclusão' };
      const entityNames = {
        users: 'usuário', user: 'usuário', profile: 'perfil', tools: 'função do site',
        documents: 'documento', ramais: 'ramal', favorites: 'favorito', events: 'evento',
      };
      const entityLabel = entityNames[entityKey] || String(entity || 'item');
      const fieldLabels = {
        sector_name: 'setor',
        name: 'nome completo',
        email: 'e-mail',
        cargo: 'cargo',
        chapa: 'chapa',
        role: 'tipo de acesso',
        is_active: 'situação',
      };
      const visibleFields = String(targetField || '')
        .split(',')
        .map((field) => field.trim())
        .filter(Boolean)
        .map((field) => fieldLabels[field] || field)
        .join(', ');
      const fieldDetail = visibleFields ? ` Campo alterado: ${visibleFields}.` : '';
      await createNotificationSafe(db, {
        title: `${verbs[mutation]} de ${entityLabel}`,
        body: `Alteração realizada por ${userId || 'sistema'}.${fieldDetail}`,
        type: mutation === 'CREATE' ? 'news' : mutation === 'DELETE' ? 'alert' : 'update',
        icon: mutation === 'CREATE' ? 'Bell' : mutation === 'DELETE' ? 'AlertCircle' : 'Zap',
      });
    }
  } catch (err) {
    // Do not block the main request path if audit fails
    logger.error({ err }, 'auditLog error');
  }
}
