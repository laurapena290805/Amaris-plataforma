const OPTIONS_MARK = /(?:^|\n)[ \t>*_#-]*OPCIONES[ \t]*:[ \t*_]*/gi;
// Algunos modelos (Groq, Cerebras) dejan el marcador en la misma línea del texto: "... ¿Qué prefieres? OPCIONES: a | b | c"
const INLINE_MARK = /[ \t]+[*_]*OPCIONES[ \t]*:[ \t*_]*/g;

const cleanOption = (o) => o.replace(/^[\s*_•\-–>]+/, '').replace(/[\s*_.]+$/, '');

function findMark(raw) {
  let idx = -1; let len = 0; let m;
  for (const re of [OPTIONS_MARK, INLINE_MARK]) {
    re.lastIndex = 0;
    while ((m = re.exec(raw)) !== null) { if (m.index >= idx) { idx = m.index; len = m[0].length; } }
  }
  return { idx, len };
}

export function splitOptions(raw, final) {
  const { idx, len } = findMark(raw);
  if (idx === -1) {
    if (!final) {
      const nl = raw.lastIndexOf('\n');
      const tail = raw.slice(nl + 1).replace(/^[ \t>*_#-]+/, '').trimEnd().toUpperCase();
      if (tail.length >= 2 && 'OPCIONES:'.startsWith(tail)) {
        return { text: raw.slice(0, nl < 0 ? 0 : nl).trimEnd(), options: [] };
      }
      // marcador a medio escribir en la misma línea (por ejemplo "...ahora? OPCI")
      const token = raw.split(/\s/).pop().replace(/^[*_]+/, '');
      if (token.length >= 3 && token === token.toUpperCase() && 'OPCIONES:'.startsWith(token)) {
        return { text: raw.slice(0, raw.length - raw.split(/\s/).pop().length).trimEnd(), options: [] };
      }
    }
    return { text: raw.trimEnd(), options: [] };
  }
  const text = raw.slice(0, idx).trimEnd();
  const options = final
    ? raw.slice(idx + len).split('|').map(cleanOption).filter((o) => o && o.length <= 70).slice(0, 3)
    : [];
  return { text, options };
}

// Quita restos de markdown que algunos modelos devuelven y respeta los saltos de línea.
export function cleanMarkdown(raw) {
  return String(raw || '')
    .replace(/\r\n/g, '\n')
    .replace(/^[ \t]*#{1,6}[ \t]*/gm, '')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/^[ \t]*[*•-][ \t]+/gm, '• ')
    .replace(/[ \t]+###[ \t]+/g, '\n\n')
    .replace(/[ \t]+\*[ \t]+(?=\S)/g, '\n• ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}