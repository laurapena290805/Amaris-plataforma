const { EMOTIONS } = require('../prompts');
const { stripLegacyHint, normalizeHistory } = require('../text');

const SESSION_ID = /^[A-Za-z0-9_-]{6,100}$/;

function parseChatBody(body, limits) {
  if (!body || typeof body !== 'object') return { ok: false, error: 'El cuerpo debe ser JSON.' };
  if (typeof body.message !== 'string') return { ok: false, error: 'Se requiere message.' };
  if (typeof body.sessionId !== 'string' || !SESSION_ID.test(body.sessionId)) {
    return { ok: false, error: 'Se requiere un sessionId válido (letras, números, _ y -).' };
  }
  const message = stripLegacyHint(body.message).trim();
  if (!message) return { ok: false, error: 'El mensaje está vacío.' };
  if (message.length > limits.maxMessageChars) {
    return { ok: false, error: `El mensaje es demasiado largo (máximo ${limits.maxMessageChars} caracteres).` };
  }
  return {
    ok: true,
    value: {
      message,
      sessionId: body.sessionId,
      emotion: EMOTIONS.includes(body.emotion) ? body.emotion : undefined,
      style: body.style === 'concise' ? 'concise' : undefined,
      history: normalizeHistory(body.history, { maxMessages: limits.maxHistoryMessages, maxChars: limits.maxMessageChars }),
    },
  };
}

module.exports = { parseChatBody };
