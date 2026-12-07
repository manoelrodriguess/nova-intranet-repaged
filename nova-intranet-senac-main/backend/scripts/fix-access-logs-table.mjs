import 'dotenv/config.js';
import sql from 'mssql';

const BRASILIA_NOW_SQL = `CAST(SYSUTCDATETIME() AT TIME ZONE 'UTC' AT TIME ZONE 'E. South America Standard Time' AS DATETIME2)`;

const sqlServerConfig = {
  server: process.env.SQLSERVER_HOST,
  port: parseInt(process.env.SQLSERVER_PORT || '1433', 10),
  user: process.env.SQLSERVER_USER,
  password: process.env.SQLSERVER_PASSWORD,
  database: process.env.SQLSERVER_DATABASE,
  authentication: { type: 'default' },
  options: {
    encrypt: false,
    trustServerCertificate: true,
    connectionTimeout: 30000,
    requestTimeout: 30000,
  },
};

async function columnExists(pool, columnName) {
  const result = await pool.request()
    .input('columnName', sql.VarChar, columnName)
    .query(`
      SELECT COUNT(*) AS total
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = 'dbo'
        AND TABLE_NAME = 'access_logs'
        AND COLUMN_NAME = @columnName
    `);

  return result.recordset[0]?.total > 0;
}

async function indexExists(pool, indexName) {
  const result = await pool.request()
    .input('indexName', sql.VarChar, indexName)
    .query(`
      SELECT COUNT(*) AS total
      FROM sys.indexes
      WHERE object_id = OBJECT_ID('dbo.access_logs')
        AND name = @indexName
    `);

  return result.recordset[0]?.total > 0;
}

async function renameColumn(pool, oldName, newName) {
  await pool.request().query(`
    EXEC sp_rename 'dbo.access_logs.${oldName}', '${newName}', 'COLUMN'
  `);
}

async function dropColumn(pool, columnName) {
  await pool.request().query(`
    ALTER TABLE dbo.access_logs
    DROP COLUMN ${columnName}
  `);
}

async function fixAccessLogsTable() {
  let pool;

  try {
    pool = new sql.ConnectionPool(sqlServerConfig);
    await pool.connect();
    console.log('OK Connected to SQL Server');

    if (await columnExists(pool, 'user_id') && !(await columnExists(pool, 'chapa'))) {
      await renameColumn(pool, 'user_id', 'chapa');
      console.log('OK Column user_id renamed to chapa.');
    }

    if (await columnExists(pool, 'action') && !(await columnExists(pool, 'event_type'))) {
      await renameColumn(pool, 'action', 'event_type');
      console.log('OK Column action renamed to event_type.');
    }

    if (await columnExists(pool, 'created_at') && !(await columnExists(pool, 'login_at'))) {
      await renameColumn(pool, 'created_at', 'login_at');
      console.log('OK Column created_at renamed to login_at.');
    }

    if (!(await columnExists(pool, 'logout_at'))) {
      await pool.request().query(`
        ALTER TABLE dbo.access_logs
        ADD logout_at DATETIME2 NULL
      `);
      console.log('OK Column logout_at created.');
    }

    if (!(await columnExists(pool, 'event_type'))) {
      await pool.request().query(`
        ALTER TABLE dbo.access_logs
        ADD event_type VARCHAR(50) NOT NULL CONSTRAINT DF_access_logs_event_type DEFAULT 'session'
      `);
      console.log('OK Column event_type created.');
    }

    if (!(await columnExists(pool, 'login_at'))) {
      await pool.request().query(`
        ALTER TABLE dbo.access_logs
        ADD login_at DATETIME2 NOT NULL CONSTRAINT DF_access_logs_login_at DEFAULT ${BRASILIA_NOW_SQL}
      `);
      console.log('OK Column login_at created.');
    }

    if (!(await columnExists(pool, 'chapa'))) {
      await pool.request().query(`
        ALTER TABLE dbo.access_logs
        ADD chapa VARCHAR(50) NULL
      `);
      console.log('OK Column chapa created.');
    }

    await pool.request().query(`
      ALTER TABLE dbo.access_logs
      ALTER COLUMN chapa VARCHAR(50) NULL
    `);

    await pool.request().query(`
      ALTER TABLE dbo.access_logs
      ALTER COLUMN event_type VARCHAR(50) NOT NULL
    `);

    await pool.request().query(`
      ALTER TABLE dbo.access_logs
      ALTER COLUMN user_agent NVARCHAR(MAX) NULL
    `);

    await pool.request().query(`
      ALTER TABLE dbo.access_logs
      ALTER COLUMN login_at DATETIME2 NOT NULL
    `);

    const loginDefaultExists = await pool.request().query(`
      SELECT dc.name AS constraint_name
      FROM sys.default_constraints dc
      JOIN sys.columns c
        ON c.default_object_id = dc.object_id
      JOIN sys.tables t
        ON t.object_id = c.object_id
      WHERE t.name = 'access_logs'
        AND c.name = 'login_at'
    `);

    const loginDefaultName = loginDefaultExists.recordset[0]?.constraint_name || null;
    if (loginDefaultName) {
      await pool.request().query(`
        ALTER TABLE dbo.access_logs
        DROP CONSTRAINT [${loginDefaultName}]
      `);
      console.log(`OK Constraint ${loginDefaultName} removed.`);
    }

    await pool.request().query(`
      ALTER TABLE dbo.access_logs
      ADD CONSTRAINT DF_access_logs_login_at DEFAULT ${BRASILIA_NOW_SQL} FOR login_at
    `);
    console.log('OK Default de login_at ajustado para horario de Brasilia.');

    await pool.request().query(`
      UPDATE dbo.access_logs
      SET event_type = 'session'
      WHERE event_type IS NULL OR LTRIM(RTRIM(event_type)) = '' OR event_type = 'login'
    `);

    await pool.request().query(`
      UPDATE dbo.access_logs
      SET
        login_at = DATEADD(hour, -3, login_at),
        logout_at = CASE
          WHEN logout_at IS NULL THEN NULL
          ELSE DATEADD(hour, -3, logout_at)
        END
      WHERE login_at IS NOT NULL
    `);
    console.log('OK Registros existentes convertidos de UTC para horario de Brasilia.');

    const sessionIndexName = 'idx_access_logs_session_token_hash';
    if (await indexExists(pool, sessionIndexName)) {
      await pool.request().query(`DROP INDEX ${sessionIndexName} ON dbo.access_logs`);
      console.log(`OK Index ${sessionIndexName} removed.`);
    }

    if (await columnExists(pool, 'tool_id')) {
      await dropColumn(pool, 'tool_id');
      console.log('OK Column tool_id removed.');
    }

    if (await columnExists(pool, 'ip')) {
      await dropColumn(pool, 'ip');
      console.log('OK Column ip removed.');
    }

    if (await columnExists(pool, 'session_token_hash')) {
      await dropColumn(pool, 'session_token_hash');
      console.log('OK Column session_token_hash removed.');
    }

    const verify = await pool.request().query(`
      SELECT COLUMN_NAME, IS_NULLABLE, DATA_TYPE
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = 'dbo'
        AND TABLE_NAME = 'access_logs'
      ORDER BY ORDINAL_POSITION
    `);

    console.log('INFO Final structure summary:');
    verify.recordset.forEach((column) => {
      console.log(`  - ${column.COLUMN_NAME}: ${column.DATA_TYPE} (NULL: ${column.IS_NULLABLE})`);
    });
  } catch (error) {
    console.error('ERROR:', error.message);
    process.exitCode = 1;
  } finally {
    if (pool) {
      await pool.close();
    }
  }
}

fixAccessLogsTable();
