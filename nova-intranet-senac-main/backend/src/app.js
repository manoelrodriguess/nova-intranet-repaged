import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import crypto from 'crypto';
import rateLimit from 'express-rate-limit';
import Redis from 'ioredis';
import RedisStore from 'rate-limit-redis';
import logger from './utils/logger.js';
import pinoHttp from 'pino-http';
import * as Sentry from '@sentry/node';
import authRoutes from './routes/auth.routes.js';
import swaggerUi from 'swagger-ui-express';
import swaggerJSDoc from 'swagger-jsdoc';
import dashboardRoutes from './routes/dashboard.routes.js';
import toolsRoutes from './routes/tools.routes.js';
import documentsRoutes from './routes/documents.routes.js';
import favoritesRoutes from './routes/favorites.routes.js';
import analyticsRoutes from './routes/analytics.routes.js';
import eventsRoutes from './routes/events.routes.js';
import ramaisRoutes from './routes/ramais.routes.js';
import notificationsRoutes from './routes/notifications.routes.js';
import { db } from './config/db.js';
import { errorHandler } from './middlewares/error.middleware.js';

const app = express();

// Sentry (optional)
if (process.env.SENTRY_DSN) {
  Sentry.init({ dsn: process.env.SENTRY_DSN });
  app.use(Sentry.Handlers.requestHandler());
}

// pino-http for request logging
app.use(pinoHttp({ logger }));

// Compression
app.use(compression());

// CORS - whitelist via env
// default allow both common dev ports 5173 (Vite) and 3000 (CRA/Next/dev)
const allowed = (process.env.CORS_ORIGIN || 'http://localhost:5173,http://localhost:3000').split(',').map(s => s.trim());
app.use(cors({
  origin: (origin, cb) => {
    if (!origin) return cb(null, true);
    if (allowed.includes(origin)) return cb(null, true);
    return cb(new Error('CORS not allowed'));
  },
  credentials: true
}));

app.use(express.json());
app.use(cookieParser());

// Serve uploaded files
app.use('/uploads', express.static('uploads'));

// Rate limiter (Redis-backed if REDIS_URL provided, otherwise memory store)
let store = undefined;
if (process.env.REDIS_URL) {
  try {
    const client = new Redis(process.env.REDIS_URL);
    store = new RedisStore({ sendCommand: (...args) => client.call(...args) });
  } catch (e) {
    logger.warn('Redis rate-limit store init failed, falling back to memory store');
  }
}
const apiLimiter = rateLimit({ windowMs: 60_000, max: 120, standardHeaders: true, legacyHeaders: false, store });
const loginLimiter = rateLimit({ windowMs: 15 * 60_000, max: 10, standardHeaders: true, legacyHeaders: false, store }); // 10 attempts per 15 min

// Apply global rate limit to all API except auth routes
app.use('/api', (req, res, next) => {
  if (req.path.startsWith('/auth')) return next(); // skip rate limit for auth routes
  return apiLimiter(req, res, next);
});

// Simple CSRF Protection using tokens in cookies
// For REST APIs, we use a double-submit cookie pattern

// CSRF middleware - validates token from header against cookie
function csrfValidate(req, res, next) {
  const token = req.headers['x-csrf-token'] || req.body?.csrfToken;
  const cookieToken = req.cookies?.csrfToken;
  
  if (token && cookieToken && token === cookieToken) {
    return next(); // Token valid
  }
  
  // Token invalid or missing
  logger.warn({ path: req.path, method: req.method, hasToken: !!token, hasCookie: !!cookieToken }, 'CSRF validation failed');
  return res.status(403).json({ message: 'CSRF token invalid or missing' });
}

// CSRF token endpoint - returns token to set in cookie on client
app.get('/api/csrf-token', (req, res) => {
  // Generate a random CSRF token
  const token = crypto.randomBytes(32).toString('hex');
  
  // Set as httpOnly cookie
  res.cookie('csrfToken', token, {
    httpOnly: false, // Need to read it in JS to send in header
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 3600000 // 1 hour
  });
  
  return res.json({ csrfToken: token });
});

// Apply CSRF validation to non-auth POST/PUT/DELETE routes
app.use('/api', (req, res, next) => {
  // Skip CSRF for safe methods
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }
  
  // Skip CSRF for auth routes (login, refresh, logout)
  if (req.path.startsWith('/auth')) {
    return next();
  }
  
  // Skip CSRF for token-authenticated routes (Bearer token already provides security)
  if (req.path.startsWith('/me/favorites')) {
    return next();
  }
  
  // Skip CSRF for admin routes (they use Bearer token)
  if (req.path.startsWith('/admin')) {
    return next();
  }
  
  // Skip CSRF for requests with valid Bearer token (JWT provides sufficient security)
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return next();
  }
  
  // Validate CSRF for all other requests
  return csrfValidate(req, res, next);
});

// Swagger/OpenAPI
const swaggerSpec = swaggerJSDoc({
  definition: {
    openapi: '3.0.0',
    info: { title: 'Intranet API', version: '1.0.0' },
  },
  apis: ['./src/routes/*.js', './src/controllers/*.js'],
});
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get('/api/health', async (_req, res) => {
  try {
    await db.query('SELECT 1');
    return res.status(200).json({ ok: true, db: 'connected', timestamp: new Date().toISOString() });
  } catch (err) {
    logger.error('healthcheck db error:', err);
    return res.status(503).json({ ok: false, db: 'disconnected', timestamp: new Date().toISOString() });
  }
});

// Log auth requests (help debug missing CSRF / cookie issues)
app.use('/api/auth', (req, res, next) => {
  try {
    logger.info({ path: req.path, method: req.method, hasCsrfHeader: !!req.headers['x-csrf-token'], cookiePresent: !!req.headers.cookie, body: req.body }, 'Auth request');
  } catch (e) {
    // ignore logging errors
  }
  return next();
}, authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/tools', toolsRoutes);
app.use('/api/documents', documentsRoutes);
app.use('/api/me/favorites', favoritesRoutes);
app.use('/api/me', (await import('./routes/me.routes.js')).default);
app.use('/api/admin', (await import('./routes/admin.routes.js')).default);
app.use('/api/search', (await import('./routes/search.routes.js')).default);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/events', eventsRoutes);
app.use('/api/ramais', ramaisRoutes);
app.use('/api/notifications', notificationsRoutes);

// global error handler
app.use(errorHandler);

export default app;
