import { verifyAccessToken } from '../config/jwt.js';
import { db } from '../config/db.js';
import { auditLog } from '../utils/audit.js';

export async function auth(req, res, next) {
  let token = null;
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) {
    token = header.slice(7);
  }

  if (!token && req.cookies) {
    token = req.cookies.accessToken;
  }

  if (!token) {
    await auditLog(db, {
      userId: null,
      action: 'access_denied',
      entity: 'auth',
      module: 'Authentication',
      actionType: 'ACCESS_DENIED',
      targetField: 'token',
      beforeValue: 'missing',
      afterValue: null,
      ip: req.ip || null,
      origin: req.headers['user-agent'] || null,
      meta: { path: req.path, method: req.method }
    });
    return res.status(401).json({ message: 'Não autorizado' });
  }

  try {
    const decoded = verifyAccessToken(token);
    req.user = decoded;
    next();
  } catch (err) {
    await auditLog(db, {
      userId: null,
      action: 'access_denied',
      entity: 'auth',
      module: 'Authentication',
      actionType: 'ACCESS_DENIED',
      targetField: 'token',
      beforeValue: token,
      afterValue: 'invalid_or_expired',
      ip: req.ip || null,
      origin: req.headers['user-agent'] || null,
      meta: { path: req.path, method: req.method }
    });
    return res.status(401).json({ message: 'Token inválido ou expirado' });
  }
}

export function optionalAuth(req, _res, next) {
  let token = null;
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) {
    token = header.slice(7);
  }
  
  if (!token && req.cookies) {
    token = req.cookies.accessToken;
  }
  
  if (!token) return next();
  try {
    req.user = verifyAccessToken(token);
  } catch {
    
  }
  next();
}

export function requireRole(role) {
  return async (req, res, next) => {
    if (!req.user) {
      await auditLog(db, {
        userId: null,
        action: 'access_denied',
        entity: 'auth',
        module: 'Authorization',
        actionType: 'ACCESS_DENIED',
        targetField: 'role',
        beforeValue: 'none',
        afterValue: role,
        ip: req.ip || null,
        origin: req.headers['user-agent'] || null,
        meta: { path: req.path, method: req.method }
      });
      return res.status(401).json({ message: 'Não autorizado' });
    }

    if (req.user.role !== role) {
      await auditLog(db, {
        userId: req.user?.id || null,
        action: 'access_denied',
        entity: 'auth',
        module: 'Authorization',
        actionType: 'ACCESS_DENIED',
        targetField: 'role',
        beforeValue: req.user.role,
        afterValue: role,
        ip: req.ip || null,
        origin: req.headers['user-agent'] || null,
        meta: { path: req.path, method: req.method }
      });
      return res.status(403).json({ message: 'Acesso negado' });
    }

    next();
  };
}
