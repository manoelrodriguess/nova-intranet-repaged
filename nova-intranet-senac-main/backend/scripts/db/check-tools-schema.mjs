import 'dotenv/config.js';
import mssql from 'mssql';

async function checkToolsSchema() {
  try {
    const config = {
      server: process.env.SQLSERVER_HOST || 'localhost',
      port: parseInt(process.env.SQLSERVER_PORT || '1433', 10),
      user: process.env.SQLSERVER_USER,
      password: process.env.SQLSERVER_PASSWORD,
      database: process.env.SQLSERVER_DATABASE,
      authentication: { type: 'default' },
      options: {
        encrypt: false,
        trustServerCertificate: true,
        connectionTimeout: 30000,
      }
    };
    
    const pool = new mssql.ConnectionPool(config);
    await pool.connect();
    
    // Check tools table columns
    const result = await pool.request().query(`
      SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_NAME = 'tools'
      ORDER BY ORDINAL_POSITION
    `);
    
    console.log('Tools table columns:');
    console.log(JSON.stringify(result.recordset, null, 2));
    
    await pool.close();
  } catch (err) {
    console.error('Error:', err.message);
  }
}

checkToolsSchema();
