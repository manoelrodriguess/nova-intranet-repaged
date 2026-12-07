import { Router } from 'express';
import { listRamais, createRamal, updateRamal, deleteRamal } from '../controllers/ramais.controller.js';
import { auth, requireRole } from '../middlewares/auth.middleware.js';

const router = Router();
router.get('/', listRamais);
router.post('/', auth, requireRole('admin'), createRamal);
router.put('/:id', auth, requireRole('admin'), updateRamal);
router.delete('/:id', auth, requireRole('admin'), deleteRamal);

export default router;
