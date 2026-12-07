import { Router } from 'express';
import { mostAccessed } from '../controllers/analytics.controller.js';

const router = Router();

router.get('/most-accessed', mostAccessed);

export default router;
