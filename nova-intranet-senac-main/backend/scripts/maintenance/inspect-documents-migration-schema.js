import { db } from '../../src/config/db.js';

try {
  const [rows] = await db.query(`
    SELECT TABLE_NAME, COLUMN_NAME, DATA_TYPE
      FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_NAME IN ('tools', 'documents', 'favorites', 'access_logs', 'ramais')
     ORDER BY TABLE_NAME, ORDINAL_POSITION
  `);

  console.log(JSON.stringify(rows, null, 2));
} finally {
  await db.close();
}
