import 'dotenv/config.js';
import mssql from 'mssql';

async function checkAdminUser() {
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
    
    console.log('Connecting to:', config.server, ':', config.port, 'Database:', config.database);
    
    const pool = new mssql.ConnectionPool(config);
    await pool.connect();
    
    const result = await pool.request().query(`
      SELECT chapa, email, nome, is_admin 
      FROM colaborador 
      WHERE is_admin = 1 OR chapa = 'admin' OR chapa = '123'
      ORDER BY chapa
    `);
    
    console.log('Admin users found:');
    console.log(JSON.stringify(result.recordset, null, 2));
    
    await pool.close();
  } catch (err) {
    console.error('Error:', err.message);
  }
}

checkAdminUser();
