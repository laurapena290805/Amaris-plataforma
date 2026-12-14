function createRateLimiter({ perMinute, now = Date.now }) {
  const hits = new Map();   // ip → { start, count }
  return function rateLimit(req, res, next) {
    const t = now();
    const ip = req.ip || 'desconocida';
    let h = hits.get(ip);
    if (!h || t - h.start >= 60_000) {
      h = { start: t, count: 0 };
      hits.set(ip, h);
      if (hits.size > 10_000) for (const [k, v] of hits) if (t - v.start >= 60_000) hits.delete(k);
    }
    h.count += 1;
    if (h.count > perMinute) {
      res.set('Retry-After', String(Math.max(1, Math.ceil((h.start + 60_000 - t) / 1000))));
      return res.status(429).json({ error: 'Demasiadas solicitudes. Espera un momento e intenta de nuevo.' });
    }
    return next();
  };
}

module.exports = { createRateLimiter };
