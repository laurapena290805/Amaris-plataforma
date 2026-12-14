class LlmError extends Error {
  constructor(provider, status, message) {
    super(message);
    this.name = 'LlmError';
    this.provider = provider;
    this.status = status;
  }
}

// Une una señal externa (cliente que se fue) con un tiempo máximo.
function withTimeout(signal, ms) {
  const ctrl = new AbortController();
  const onAbort = () => ctrl.abort();
  if (signal) { if (signal.aborted) ctrl.abort(); else signal.addEventListener('abort', onAbort, { once: true }); }
  const timer = setTimeout(() => ctrl.abort(), ms);
  return { signal: ctrl.signal, cleanup: () => { clearTimeout(timer); signal && signal.removeEventListener('abort', onAbort); } };
}

module.exports = { LlmError, withTimeout };
