const num = (v, d) => (v !== undefined && v !== '' && Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : d);
const csv = (v) => (v || '').split(',').map((s) => s.trim()).filter(Boolean);

function loadConfig(env = process.env) {
  return {
    port: num(env.PORT, 5000),
    allowedOrigins: csv(env.ALLOWED_ORIGINS),
    trustProxy: env.TRUST_PROXY === '1',

    providers: csv(env.LLM_PROVIDERS || 'gateway,gemini'),
    gateway: {
      url: (env.AI_GATEWAY_URL || '').replace(/\/+$/, ''),
      secret: env.GATEWAY_SECRET || '',
      timeoutMs: num(env.GATEWAY_TIMEOUT_MS, 30000),
    },
    gemini: {
      apiKey: env.GEMINI_API_KEY || '',
      model: env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
      baseUrl: (env.GEMINI_BASE_URL || 'https://generativelanguage.googleapis.com/v1beta').replace(/\/+$/, ''),
      timeoutMs: num(env.GEMINI_TIMEOUT_MS, 30000),
    },

    limits: {
      bodyLimit: '32kb',
      maxMessageChars: 2000,       
      maxHistoryMessages: 12,   
      sessionTtlMs: num(env.SESSION_TTL_MIN, 360) * 60 * 1000,
      maxSessions: num(env.MAX_SESSIONS, 5000),
      rateLimitPerMin: num(env.RATE_LIMIT_PER_MIN, 30),
    },

    maxTokens: { amaris: num(env.AMARIS_MAX_TOKENS, 700), lex: num(env.LEX_MAX_TOKENS, 700) },
  };
}

module.exports = { loadConfig };