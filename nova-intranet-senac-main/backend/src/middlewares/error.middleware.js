import logger from '../utils/logger.js';

export function errorHandler(err, _req, res, _next) {
  logger.error({ err }, 'Unhandled error');
  const status = err.status || 500;
  const message = process.env.NODE_ENV === 'production' ? 'Erro interno' : err.message || 'Erro interno';
  res.status(status).json({ message });
}
