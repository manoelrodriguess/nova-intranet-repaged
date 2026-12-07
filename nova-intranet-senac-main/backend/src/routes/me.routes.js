import { Router } from 'express';
import { auth } from '../middlewares/auth.middleware.js';
import { getMe, updateMe, listSessions, revokeSession, updatePassword } from '../controllers/me.controller.js';

const router = Router();

router.get('/', auth, getMe);
router.put('/', auth, updateMe);
router.get('/sessions', auth, listSessions);
router.post('/sessions/revoke/:id', auth, revokeSession);
router.post('/password', auth, updatePassword);

export default router;
