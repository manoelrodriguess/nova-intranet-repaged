import { Router } from 'express';
import { login, refresh, logout, forgotPassword, resetPassword } from '../controllers/auth.controller.js';
import { db } from '../config/db.js';
import { verifyAccessToken } from '../config/jwt.js';
import rateLimit from 'express-rate-limit';

const router = Router();

// stricter rate limit for login endpoint
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 15, standardHeaders: true, legacyHeaders: false });

router.post('/login', loginLimiter, login);
router.post('/forgot-password', loginLimiter, forgotPassword);
router.post('/reset-password', loginLimiter, resetPassword);
router.post('/refresh', refresh);
router.post('/logout', logout);

// convenience route to check auth status and return current user (cookie-based)
router.get('/me', async (req, res) => {
  try {
    const token = req.cookies?.accessToken;
    if (!token) return res.status(401).json({ message: 'Not authenticated' });
    const payload = verifyAccessToken(token);

    const [rows] = await db.query(
      `SELECT TOP 1 chapa AS id,
              chapa,
              email,
              nome AS name,
              CASE WHEN is_admin = 1 THEN 'admin' ELSE 'user' END AS role,
              1 AS is_active,
              unidade AS sector_id
       FROM Colaborador
       WHERE chapa = ?`,
      [payload.chapa]
    );
    const user = rows?.[0];

    if (!user || !user.is_active) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    return res.json(user);
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }
});

export default router;
