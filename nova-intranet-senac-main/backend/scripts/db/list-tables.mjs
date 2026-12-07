import sql from 'mssql';

const config = {
  server: '10.9.8.74',
  port: 1433,
  user: 'senac_intranet',
  password: 'L!237006476917ug',
  database: 'SENAC_Intranet',
  authentication: { type: 'default' },
  options: { encrypt: false, trustServerCertificate: true, connectionTimeout: 30000 }
};

async function listTables() {
  const pool = new sql.ConnectionPool(config);
  try {
    await pool.connect();
    const result = await pool.request().query("SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_TYPE='BASE TABLE' ORDER BY TABLE_NAME");
    result.recordset.forEach(row => console.log(row.TABLE_NAME));
    await pool.close();
  } catch (e) {
    console.error(e.message);
  }
}

listTables();
