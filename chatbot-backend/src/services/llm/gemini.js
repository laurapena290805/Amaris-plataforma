const { LlmError, withTimeout } = require('./errors');

const SAFETY = ['HARASSMENT', 'HATE_SPEECH', 'SEXUALLY_EXPLICIT', 'DANGEROUS_CONTENT'].map((c) => ({
  category: `HARM_CATEGORY_${c}`, threshold: 'BLOCK_NONE',
}));

async function* geminiChunks({ cfg, fetchImpl }, { system, messages, maxTokens, signal }) {
  const t = withTimeout(signal, cfg.timeoutMs);
  try {
    const generationConfig = { temperature: 0.7, maxOutputTokens: maxTokens, topP: 0.95, topK: 40 };

    if (/gemini-(3|[4-9])/i.test(cfg.model)) generationConfig.thinkingConfig = { thinkingLevel: 'low' };
    else if (/flash/i.test(cfg.model)) generationConfig.thinkingConfig = { thinkingBudget: 0 };

    const res = await fetchImpl(`${cfg.baseUrl}/models/${encodeURIComponent(cfg.model)}:generateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': cfg.apiKey },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: system }] },
        contents: messages.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
        generationConfig,
        safetySettings: SAFETY,
      }),
      signal: t.signal,
    });
    if (!res.ok) {
      try { await res.body?.cancel(); } catch { /* nada */ }
      throw new LlmError('gemini', res.status, `Gemini respondió ${res.status}`);
    }
    const data = await res.json();
    const text = (data.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('');
    if (!text.trim()) throw new LlmError('gemini', null, 'Gemini devolvió una respuesta vacía');
    yield text;
  } catch (e) {
    if (e instanceof LlmError) throw e;
    throw new LlmError('gemini', null, e && e.name === 'AbortError' ? 'tiempo de espera agotado' : 'sin conexión con Gemini');
  } finally {
    t.cleanup();
  }
}

module.exports = { geminiChunks };