import pino from 'pino';
import pretty from 'pino-pretty';

const options = {
  level: process.env.LOG_LEVEL || 'info',
  base: { pid: false },
};

const logger = process.env.NODE_ENV === 'production'
  ? pino(options)
  : pino(options, pretty({ colorize: process.stdout.isTTY }));

export default logger;
