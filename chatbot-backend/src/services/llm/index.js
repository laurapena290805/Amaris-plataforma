// Elige el proveedor: primero el servicio de IA y, si falla ANTES de empezar a responder, Gemini.
const { LlmError } = require('./errors');
const { gatewayChunks } = require('./gateway');
const { geminiChunks } = require('./gemini');

function createLlm(config, { fetchImpl = globalThis.fetch, log = () => {} } = {}) {
  const available = [];
  for (const name of config.providers) {
    if (name === 'gateway' && config.gateway.url && config.gateway.secret) {
      available.push({ name, chunks: (p) => gatewayChunks({ cfg: config.gateway, fetchImpl }, p) });
    } else if (name === 'gemini' && config.gemini.apiKey) {
      available.push({ name, chunks: (p) => geminiChunks({ cfg: config.gemini, fetchImpl }, p) });
    }
  }

  /** Devuelve { provider, chunks } cuando el primer fragmento ya llegó; si no, prueba con el siguiente. */
  async function open(params) {
    if (!available.length) throw new LlmError('none', null, 'No hay proveedores de IA configurados');
    const failures = [];
    for (const p of available) {
      if (params.signal && params.signal.aborted) break;
      const it = p.chunks(params)[Symbol.asyncIterator]();
      try {
        const first = await it.next();
        if (first.done) throw new LlmError(p.name, null, 'respuesta vacía');
        return { provider: p.name, chunks: prepend(first.value, it) };
      } catch (e) {
        failures.push(`${p.name}: ${e.message}`);
        log(`proveedor ${p.name} falló (${e.message}); se prueba el siguiente`);
      }
    }
    throw new LlmError('all', null, `Ningún proveedor respondió (${failures.join('; ') || 'cancelado'})`);
  }

  return { open, names: available.map((p) => p.name) };
}

async function* prepend(first, it) {
  yield first;
  for (;;) {
    const { done, value } = await it.next();
    if (done) return;
    yield value;
  }
}

module.exports = { createLlm };
