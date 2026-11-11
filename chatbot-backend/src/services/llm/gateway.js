// Servicio de IA propio (Groq + Cerebras, alojado en Netlify). Responde texto plano por partes.
const { LlmError, withTimeout } = require('./errors');

async function* gatewayChunks({ cfg, fetchImpl }, { system, messages, maxTokens, signal }) {
  const t = withTimeout(signal, cfg.timeoutMs);
  try {
    const res = await fetchImpl(`${cfg.url}/chat`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${cfg.secret}` },
      body: JSON.stringify({
        messages: [{ role: 'system', content: system }, ...messages],
        max_tokens: maxTokens,
        reasoning_effort: 'low',          // menos razonamiento interno = menos tokens gastados y respuestas más rápidas
      }),
      signal: t.signal,
    });
    if (!res.ok) {
      try { await res.body?.cancel(); } catch { /* nada */ }
      throw new LlmError('gateway', res.status, `el servicio de IA respondió ${res.status}`);
    }
    const decoder = new TextDecoder();
    for await (const chunk of res.body) {
      const text = decoder.decode(chunk, { stream: true });
      if (text) yield text;
    }
    const rest = decoder.decode();
    if (rest) yield rest;
  } catch (e) {
    if (e instanceof LlmError) throw e;
    throw new LlmError('gateway', null, e && e.name === 'AbortError' ? 'tiempo de espera agotado' : 'sin conexión con el servicio de IA');
  } finally {
    t.cleanup();
  }
}

module.exports = { gatewayChunks };
