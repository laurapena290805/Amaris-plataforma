// Rutas del asistente (Amaris o Lex).
const express = require('express');
const { buildSystemPrompt } = require('../prompts');
const { parseChatBody } = require('../middleware/validate');
const { stripOptions, createPlainStream } = require('../text');

const FRIENDLY_ERROR = 'No pude generar una respuesta ahora. Intenta de nuevo en un momento.';

function createAgentRouter({ agent, config, store, llm, limiter, log }) {
  const router = express.Router();

  function handler(streaming) {
    return async (req, res) => {
      const started = Date.now();
      const parsed = parseChatBody(req.body, config.limits);
      if (!parsed.ok) return res.status(400).json({ error: parsed.error });
      const { message, sessionId, emotion, style, history } = parsed.value;

      store.seed(sessionId, agent, history);
      const messages = [...store.history(sessionId, agent), { role: 'user', content: message }];
     
      const histBudget = Number(process.env.HISTORY_MAX_CHARS) || 5000;
      const size = () => messages.reduce((n, m) => n + m.content.length, 0);
      while (messages.length > 1 && size() > histBudget) messages.shift();
      while (messages.length > 1 && messages[0].role !== 'user') messages.shift();

      const ctrl = new AbortController();
      res.on('close', () => { if (!res.writableEnded) ctrl.abort(); });

      let opened;
      try {
        opened = await llm.open({ system: buildSystemPrompt(agent, { style, emotion, query: messages.filter((m) => m.role === 'user').slice(-2).map((m) => m.content).join(' ') }), messages, maxTokens: config.maxTokens[agent], signal: ctrl.signal });
      } catch (e) {
        log(`[${agent}] sin respuesta: ${e.message}`);         
        if (res.headersSent) return res.end();
        return res.status(502).json({ error: FRIENDLY_ERROR });
      }

      let full = '';
      const plain = agent === 'lex' ? createPlainStream() : null;   
      const emit = (t) => { if (t) { full += t; if (streaming) res.write(t); } };
      if (streaming) {
        res.status(200).set({ 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-cache, no-transform', 'X-Accel-Buffering': 'no' });
        res.flushHeaders();
      }
      try {
        for await (const chunk of opened.chunks) {
          if (plain) emit(plain.push(chunk)); else emit(chunk);
        }
        if (plain) emit(plain.end());
      } catch (e) {
        log(`[${agent}] se cortó a mitad: ${e.message}`);
        if (!full) {
          if (streaming && res.headersSent) return res.end();
          return res.status(502).json({ error: FRIENDLY_ERROR });
        }
      }

      const clean = stripOptions(full).trim();
      if (clean) store.commit(sessionId, agent, message, clean);
      log(`[${agent}] ok proveedor=${opened.provider} entrada=${message.length}c salida=${full.length}c ${Date.now() - started}ms`);

      if (streaming) return res.end();
      return res.json({ response: full });
    };
  }

  router.post('/', limiter, handler(false));
  router.post('/stream', limiter, handler(true));
  router.delete('/:sessionId', (req, res) => {
    store.clear(req.params.sessionId, agent);
    res.json({ message: 'Historial borrado.' });
  });
  return router;
}

module.exports = { createAgentRouter };