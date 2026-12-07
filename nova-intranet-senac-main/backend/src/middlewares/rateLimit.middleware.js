
export function rateLimit({ windowMs = 60_000, max = 120 } = {}) {
  const hits = new Map(); 

  return function rateLimitMiddleware(req, res, next) {
    try {
      const xfwd = req.headers['x-forwarded-for'];
      const ip = (Array.isArray(xfwd) ? xfwd[0] : xfwd || '').split(',')[0].trim() || req.ip || 'unknown';
      const now = Date.now();

      let entry = hits.get(ip);
      if (!entry || entry.resetAt <= now) {
        entry = { count: 0, resetAt: now + windowMs };
        hits.set(ip, entry);
      }

      entry.count += 1;

      
      if (hits.size > 5000) {
        for (const [k, v] of hits.entries()) {
          if (v.resetAt <= now) hits.delete(k);
        }
      }

      if (entry.count > max) {
        const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
        res.setHeader('Retry-After', String(retryAfterSec));
        return res.status(429).json({ ok: false, message: 'Muitas requisições' });
      }

      return next();
    } catch (err) {
      
      return next();
    }
  };
}
