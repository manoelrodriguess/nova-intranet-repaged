import 'dotenv/config.js';
import sql from 'mssql';
import logger from '../utils/logger.js';
import { convertMySQLtoSQLServer } from '../utils/sqlConverter.js';

const config = {
  server: process.env.SQLSERVER_HOST || 'localhost',
  port: parseInt(process.env.SQLSERVER_PORT || '1433', 10),
  user: process.env.SQLSERVER_USER,
  password: process.env.SQLSERVER_PASSWORD,
  database: process.env.SQLSERVER_DATABASE,
  authentication: {
    type: 'default'
  },
  options: {
    encrypt: false,
    trustServerCertificate: true,
    connectionTimeout: 30000,
    requestTimeout: 30000,
    useUTC: true,
    appName: 'Intranet-Backend'
  },
  connectionPool: {
    min: 0,
    max: 10,
    idleTimeoutMillis: 30000
  }
};

let pool = null;
let poolConnecting = false;

async function getPool() {
  if (pool && pool.connected) {
    return pool;
  }
  
  if (poolConnecting) {
    
    let retries = 50;
    while (poolConnecting && retries > 0) {
      await new Promise(resolve => setTimeout(resolve, 100));
      retries--;
    }
    if (pool && pool.connected) return pool;
  }
  
  if (!pool || !pool.connected) {
    poolConnecting = true;
    try {
      pool = new sql.ConnectionPool(config);
      
      pool.on('error', (err) => {
        logger.error({ err }, 'SQL Server connection pool error');
        pool = null;
        poolConnecting = false;
      });
      
      logger.info(`Conectando ao SQL Server: ${config.server}:${config.port} / ${config.database}`);
      await pool.connect();
      logger.info(' Conectado ao SQL Server com sucesso');
      poolConnecting = false;
    } catch (err) {
      logger.error({ err }, ' Erro ao conectar ao SQL Server');
      pool = null;
      poolConnecting = false;
      throw err;
    }
  }
  
  return pool;
}

export const db = {
  async query(query, params = []) {
    let request = null;
    try {
      const poolConnection = await getPool();
      request = poolConnection.request();
      const { query: convertedQuery, params: convertedParams, paramCount } = convertMySQLtoSQLServer(query, params);
      
      
      if (convertedParams && convertedParams.length > 0) {
        convertedParams.forEach((param, index) => {
          request.input(`param${index}`, param);
        });
      }
      
      
      let finalQuery = convertedQuery;
      if (finalQuery.includes('@limit') || finalQuery.includes('@offset')) {
        const originalParams = params;
        if (originalParams.length >= 2) {
          const limitValue = originalParams[originalParams.length - 2];
          const offsetValue = originalParams[originalParams.length - 1];
          request.input('limit', limitValue);
          request.input('offset', offsetValue);
        }
      }
      
      const result = await request.query(finalQuery);
      
      
      return [result.recordset || [], result.recordsets?.[0] || []];
    } catch (err) {
      logger.error({ err, query, params }, 'Database query error');
      throw err;
    }
  },
  
  async execute(query, params = []) {
    let request = null;
    try {
      const poolConnection = await getPool();
      request = poolConnection.request();
      const { query: convertedQuery, params: convertedParams, paramCount } = convertMySQLtoSQLServer(query, params);
      
      
      if (convertedParams && convertedParams.length > 0) {
        convertedParams.forEach((param, index) => {
          request.input(`param${index}`, param);
        });
      }
      
      
      let finalQuery = convertedQuery;
      if (finalQuery.includes('@limit') || finalQuery.includes('@offset')) {
        const originalParams = params;
        if (originalParams.length >= 2) {
          const limitValue = originalParams[originalParams.length - 2];
          const offsetValue = originalParams[originalParams.length - 1];
          request.input('limit', limitValue);
          request.input('offset', offsetValue);
        }
      }
      
      const result = await request.query(finalQuery);
      
      
      return [result.recordset || [], result.recordsets?.[0] || []];
    } catch (err) {
      logger.error({ err, query, params }, 'Database execute error');
      throw err;
    }
  },

  async getConnection() {
    return getPool();
  },
  
  async close() {
    if (pool) {
      try {
        await pool.close();
        pool = null;
        logger.info('Connection pool fechado');
      } catch (err) {
        logger.error({ err }, 'Erro ao fechar connection pool');
      }
    }
  }
};
