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

async function listTables() {
  let pool = null;
  try {
    pool = new sql.ConnectionPool(config);
    await pool.connect();
    console.log("? Connected to SQL Server successfully\n");

    // Get all tables
    const request = pool.request();
    const result = await request.query(`
      SELECT TABLE_NAME 
      FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_CATALOG = '${process.env.SQLSERVER_DATABASE}' 
      AND TABLE_TYPE = 'BASE TABLE'
      ORDER BY TABLE_NAME
    `);

    console.log("=== ALL TABLES IN DATABASE ===\n");
    result.recordset.forEach((row, index) => {
      console.log(`${index + 1}. ${row.TABLE_NAME}`);
    });

    console.log(`\nTotal tables: ${result.recordset.length}\n`);

    // Check for specific tables
    const specificTables = ["colaboradores", "colaborador", "usuarios", "users", "refresh_tokens", "audit_logs", "sessions"];
    console.log("=== CHECKING FOR SPECIFIC TABLES ===\n");
    
    for (const table of specificTables) {
      const tableExists = result.recordset.find(t => t.TABLE_NAME.toLowerCase() === table.toLowerCase());
      if (tableExists) {
        console.log(`? FOUND: ${tableExists.TABLE_NAME}`);
      } else {
        console.log(`? NOT FOUND: ${table}`);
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

listTables();
