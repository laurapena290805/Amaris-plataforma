const OPTIONS_MARK = /(?:^|\n)[ \t>*_#-]*OPCIONES[ \t]*:[ \t*_]*/gi;

const cleanOption = (o) => o.replace(/^[\s*_•\-–>]+/, '').replace(/[\s*_.]+$/, '');

export function splitOptions(raw, final) {
  let idx = -1; let len = 0; let m;
  OPTIONS_MARK.lastIndex = 0;
  while ((m = OPTIONS_MARK.exec(raw)) !== null) { idx = m.index; len = m[0].length; }
  if (idx === -1) {
    if (!final) {
      const nl = raw.lastIndexOf('\n');
      const tail = raw.slice(nl + 1).replace(/^[ \t>*_#-]+/, '').trimEnd().toUpperCase();
      if (tail.length >= 2 && 'OPCIONES:'.startsWith(tail)) {
        return { text: raw.slice(0, nl < 0 ? 0 : nl).trimEnd(), options: [] };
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