// Gemini: queda como RESPALDO por si el servicio de IA falla. Responde completo (sin partes).
// La clave viaja en un encabezado, no en la dirección (antes iba en la URL y podía quedar en registros).
const { LlmError, withTimeout } = require('./errors');

const SAFETY = ['HARASSMENT', 'HATE_SPEECH', 'SEXUALLY_EXPLICIT', 'DANGEROUS_CONTENT'].map((c) => ({
  // Sin bloqueos: las sobrevivientes necesitan poder describir lo que vivieron sin que el filtro corte la respuesta.
  category: `HARM_CATEGORY_${c}`, threshold: 'BLOCK_NONE',
}));

async function* geminiChunks({ cfg, fetchImpl }, { system, messages, maxTokens, signal }) {
  const t = withTimeout(signal, cfg.timeoutMs);
  try {
    const generationConfig = { temperature: 0.7, maxOutputTokens: maxTokens, topP: 0.95, topK: 40 };
    // En los modelos "flash" el pensamiento interno gasta tokens del tope y puede dejar la respuesta cortada.
    if (/flash/i.test(cfg.model)) generationConfig.thinkingConfig = { thinkingBudget: 0 };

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
