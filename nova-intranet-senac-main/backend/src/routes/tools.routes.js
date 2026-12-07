import { Router } from 'express';
import { listTools } from '../controllers/tools.controller.js';
import { click } from '../controllers/analytics.controller.js';
import { optionalAuth } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/', listTools);
router.post('/:id/click', optionalAuth, click);

export default router;
