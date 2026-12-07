import 'dotenv/config';
import { syncManualDocumentsToDatabase } from '../src/manual-documents.seed.js';
import { db } from '../src/config/db.js';
import logger from '../src/utils/logger.js';

try {
  const result = await syncManualDocumentsToDatabase();
  logger.info(result, 'Seed de documentos do dashboard concluido');
  await db.close();
  process.exit(0);
} catch (err) {
  logger.error({ err }, 'Erro no seed de documentos do dashboard');
  await db.close().catch(() => {});
  process.exit(1);
}
