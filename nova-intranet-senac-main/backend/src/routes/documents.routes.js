import { Router } from 'express';
import { listDocuments } from '../controllers/documents.controller.js';

const router = Router();

router.get('/', listDocuments);

export default router;
