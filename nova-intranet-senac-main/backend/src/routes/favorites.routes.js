import { Router } from 'express';
import { auth } from '../middlewares/auth.middleware.js';
import { listFavorites, addFavorite, removeFavorite, toggleFavorite } from '../controllers/favorites.controller.js';

const router = Router();

router.get('/', auth, listFavorites);

// Recommended unified endpoint
router.post('/toggle/:toolId', auth, toggleFavorite);

// Legacy compatibility
router.post('/:toolId', auth, addFavorite);
router.delete('/:toolId', auth, removeFavorite);

export default router;
