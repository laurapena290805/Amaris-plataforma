// Limpieza del texto.
const OPTIONS_MARK = /(?:^|\n)[ \t>*_#-]*OPCIONES[ \t]*:/gi;
const INLINE_MARK = /[ \t]+[*_]*OPCIONES[ \t]*:/g;  

function stripOptions(text) {
  let idx = -1; let m;
  for (const re of [OPTIONS_MARK, INLINE_MARK]) {
    re.lastIndex = 0;
    while ((m = re.exec(text)) !== null) idx = Math.max(idx, m.index);
  }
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
    if (out.length && out[out.length - 1].role === m.role) out.pop();  
    out.push({ role: m.role, content: clean });
  }
  while (out.length && out[0].role !== 'user') out.shift();
  while (out.length && out[out.length - 1].role !== 'assistant') out.pop();
  return out;
}

// Convierte markdown a texto plano legible
function toPlain(t) {
  return t
    .replace(/[ \t]*#{1,6}[ \t]+/g, '\n\n')           
    .replace(/:[ \t]+>[ \t]*/g, ':\n')                  
    .replace(/^[ \t]*>[ \t]?/gm, '')                    
    .replace(/^[ \t]*[*-][ \t]+/gm, '• ')              
    .replace(/\*+/g, '').replace(/__+/g, '').replace(/`+/g, '')
    .replace(/[ \t]+\n/g, '\n');
}

// Versión para streaming: retiene la línea incompleta y emite solo texto ya limpio.
function createPlainStream() {
  let buf = ''; let started = false; let last = '';
  const out = (t) => {
    let r = toPlain(t).replace(/\n{3,}/g, '\n\n');
    if (!started) { r = r.replace(/^\s+/, ''); if (r) started = true; }
    else if (/\n\n$/.test(last)) r = r.replace(/^\n+/, '');
    else if (/\n$/.test(last)) r = r.replace(/^\n{2,}/, '\n');
    if (r) last = r;
    return r;
  };
  return {
    push(chunk) {
      buf += chunk;
      let cut = buf.lastIndexOf('\n') + 1;
      if (!cut && buf.length > 120) cut = buf.lastIndexOf(' ', buf.length - 8) + 1;
      if (cut <= 0) return '';
      const emit = buf.slice(0, cut); buf = buf.slice(cut);
      return out(emit);
    },
    end() { const r = out(buf); buf = ''; return r; },
  };
}

module.exports = { toPlain, createPlainStream, stripOptions, stripLegacyHint, normalizeHistory };