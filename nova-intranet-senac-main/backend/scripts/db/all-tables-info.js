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

async function getAllTablesInfo() {
  let pool = null;
  try {
    pool = new sql.ConnectionPool(config);
    await pool.connect();
    console.log("? Connected to SQL Server successfully\n");

    const tables = ["access_logs", "documents", "events", "favorites", "notifications", "Ramal", "tools", "Unidade"];

    for (const tableName of tables) {
      console.log(`\n${'='.repeat(50)}`);
      console.log(`TABLE: ${tableName}`);
      console.log('='.repeat(50));

      try {
        // Get columns
        const request = pool.request();
        const columns = await request.query(`
          SELECT 
            COLUMN_NAME,
            DATA_TYPE,
            IS_NULLABLE
          FROM INFORMATION_SCHEMA.COLUMNS
          WHERE TABLE_NAME = '${tableName}'
          ORDER BY ORDINAL_POSITION
        `);

        console.log("Columns: " + columns.recordset.map(c => c.COLUMN_NAME).join(", "));

        // Get row count
        const countRequest = pool.request();
        const countResult = await countRequest.query(`SELECT COUNT(*) as count FROM [${tableName}]`);
        console.log(`Row count: ${countResult.recordset[0].count}`);
      } catch (err) {
        console.log(`Error querying table: ${err.message}`);
      }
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

getAllTablesInfo();
