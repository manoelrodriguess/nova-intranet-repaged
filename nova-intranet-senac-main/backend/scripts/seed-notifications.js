import 'dotenv/config.js';
import { db } from '../src/config/db.js';
import { newId } from '../src/utils/id.js';

const notifications = [
  {
    title: 'Novo documento: Guia de TI 2025',
    body: 'Material de apoio publicado para consulta interna.',
    type: 'document',
    icon: 'FileText',
  },
  {
    title: 'Manual de RH foi atualizado',
    body: 'Confira a versao mais recente dos procedimentos de RH.',
    type: 'update',
    icon: 'Zap',
  },
  {
    title: 'Ramal da GTI alterado: 3456',
    body: 'Atualizacao de ramal registrada na lista corporativa.',
    type: 'ramal',
    icon: 'Phone',
  },
  {
    title: 'Novidade: Novo portal de compras',
    body: 'O portal de compras esta disponivel para acesso pela intranet.',
    type: 'news',
    icon: 'AlertCircle',
  },
];

async function tableExists() {
  const [rows] = await db.query(
    `SELECT TABLE_NAME
       FROM INFORMATION_SCHEMA.TABLES
      WHERE TABLE_NAME = ?`,
    ['notifications']
  );

  return rows.length > 0;
}

async function upsertNotification(notification) {
  const [rows] = await db.query('SELECT id FROM notifications WHERE title = ? LIMIT 1', [notification.title]);

  if (rows[0]) {
    await db.query(
      `UPDATE notifications
          SET body = ?, type = ?, icon = ?
        WHERE id = ?`,
      [notification.body, notification.type, notification.icon, rows[0].id]
    );
    return 'updated';
  }

  await db.query(
    `INSERT INTO notifications (id, title, body, type, icon, created_at)
     VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
    [newId(), notification.title, notification.body, notification.type, notification.icon]
  );
  return 'inserted';
}

async function main() {
  if (!(await tableExists())) {
    throw new Error('Tabela notifications nao encontrada.');
  }

  let inserted = 0;
  let updated = 0;

  for (const notification of notifications) {
    const result = await upsertNotification(notification);
    if (result === 'inserted') inserted += 1;
    if (result === 'updated') updated += 1;
  }

  const [countRows] = await db.query('SELECT COUNT(1) AS total FROM notifications');
  console.log(`Notificacoes: ${inserted} inseridas, ${updated} atualizadas, total ${countRows[0]?.total ?? 0}.`);
}

main()
  .catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.close();
  });
