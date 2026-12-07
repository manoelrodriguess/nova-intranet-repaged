import { Router } from 'express';
import { listNotifications } from '../controllers/notifications.controller.js';
import { auth } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/', auth, listNotifications);

export default router;
