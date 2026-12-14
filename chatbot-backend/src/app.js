const express = require('express');
const cors = require('cors');
const { createRateLimiter } = require('./middleware/rateLimit');
const { createLlm } = require('./services/llm');
const { SessionStore } = require('./services/sessions');
const { createAgentRouter } = require('./routes/agent');
const { createSessionRouter } = require('./routes/session');

function createApp({ config, llm, store, now = Date.now, log = (m) => console.log(m) }) {
  llm = llm || createLlm(config, { log });
  store = store || new SessionStore({
    ttlMs: config.limits.sessionTtlMs, maxSessions: config.limits.maxSessions, maxMessages: config.limits.maxHistoryMessages, now,
  });
  const limiter = createRateLimiter({ perMinute: config.limits.rateLimitPerMin, now });

  const app = express();
  app.disable('x-powered-by');
  if (config.trustProxy) app.set('trust proxy', 1);

  app.use(cors(config.allowedOrigins.length ? {
    origin: (origin, cb) => cb(null, !origin || config.allowedOrigins.includes(origin)),
  } : undefined));
  app.use(express.json({ limit: config.limits.bodyLimit }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'OK', proveedores: llm.names, sesiones_activas: store.sessionCount(), agentes: ['amaris', 'lex'] });
  });

  app.use('/api/chat', createSessionRouter({ store }));                               
  app.use('/api/chat', createAgentRouter({ agent: 'amaris', config, store, llm, limiter, log }));
  app.use('/api/lex', createAgentRouter({ agent: 'lex', config, store, llm, limiter, log }));

  app.use((_req, res) => res.status(404).json({ error: 'No encontrado' }));
  
  app.use((err, _req, res, _next) => {
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'El cuerpo debe ser JSON válido.' });
    if (err.type === 'entity.too.large') return res.status(413).json({ error: 'La solicitud es demasiado grande.' });
    log(`error inesperado: ${err.message}`);
    return res.status(500).json({ error: 'Error interno.' });
  });

  return { app, store, llm };
}

module.exports = { createApp };
