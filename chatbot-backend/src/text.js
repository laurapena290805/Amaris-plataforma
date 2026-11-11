// Limpieza del texto.
const OPTIONS_MARK = /(?:^|\n)[ \t>*_#-]*OPCIONES[ \t]*:/gi;

function stripOptions(text) {
  let idx = -1; let m;
  OPTIONS_MARK.lastIndex = 0;
  while ((m = OPTIONS_MARK.exec(text)) !== null) idx = m.index;
  return (idx === -1 ? text : text.slice(0, idx)).trimEnd();
}

const LEGACY_HINT = /\n*\[Instrucciones de estilo para ti:[\s\S]*\]\s*$/;
const stripLegacyHint = (text) => text.replace(LEGACY_HINT, '');

function normalizeHistory(raw, { maxMessages, maxChars }) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (const m of raw.slice(-maxMessages)) {
    if (!m || (m.role !== 'user' && m.role !== 'assistant') || typeof m.content !== 'string') continue;
    const clean = (m.role === 'assistant' ? stripOptions(m.content) : stripLegacyHint(m.content)).trim().slice(0, maxChars);
    if (!clean) continue;
    if (out.length && out[out.length - 1].role === m.role) out.pop();   // dos seguidos del mismo rol: se queda el más reciente
    out.push({ role: m.role, content: clean });
  }
  while (out.length && out[0].role !== 'user') out.shift();
  while (out.length && out[out.length - 1].role !== 'assistant') out.pop();
  return out;
}

module.exports = { stripOptions, stripLegacyHint, normalizeHistory };
