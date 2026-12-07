import sql from "mssql";
import dotenv from "dotenv";

dotenv.config();

const config = {
  server: process.env.SQLSERVER_HOST,
  port: parseInt(process.env.SQLSERVER_PORT),
  user: process.env.SQLSERVER_USER,
  password: process.env.SQLSERVER_PASSWORD,
  database: process.env.SQLSERVER_DATABASE,
  authentication: {
    type: "default"
  },
  options: {
    encrypt: false,
    trustServerCertificate: true,
    connectionTimeout: 30000,
    requestTimeout: 30000
  }
};

async function getTableDetails() {
  let pool = null;
  try {
    pool = new sql.ConnectionPool(config);
    await pool.connect();
    console.log("? Connected to SQL Server successfully\n");

    const tables = ["Colaborador", "refresh_tokens", "audit_logs"];

    for (const tableName of tables) {
      console.log(`\n${'='.repeat(60)}`);
      console.log(`TABLE: ${tableName}`);
      console.log('='.repeat(60));

      // Get columns
      const request = pool.request();
      const columns = await request.query(`
        SELECT 
          COLUMN_NAME,
          DATA_TYPE,
          IS_NULLABLE,
          COLUMN_DEFAULT
        FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_NAME = '${tableName}'
        ORDER BY ORDINAL_POSITION
      `);

      console.log("\nColumns:");
      columns.recordset.forEach((col, index) => {
        console.log(`  ${index + 1}. ${col.COLUMN_NAME} (${col.DATA_TYPE}) ${col.IS_NULLABLE === 'YES' ? '[NULL]' : '[NOT NULL]'}`);
      });

      // Get row count
      const countRequest = pool.request();
      const countResult = await countRequest.query(`SELECT COUNT(*) as count FROM [${tableName}]`);
      console.log(`\nRow count: ${countResult.recordset[0].count}`);
    }

  } catch (err) {
    console.error("? Error:", err.message);
  } finally {
    if (pool) {
      await pool.close();
      console.log("\n? Connection closed");
    }
  }
}

getTableDetails();
