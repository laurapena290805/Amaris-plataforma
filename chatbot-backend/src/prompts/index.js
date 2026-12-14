const fs = require('fs');
const path = require('path');
const AMARIS = require('./amaris');
const LEX = require('./lex');

const STYLE_CONCISE =
  'FORMATO DE RESPUESTA: responde en máximo 3 o 4 frases cortas, sin listas largas. No des toda la información ' +
  'de una vez: ofrece lo esencial y deja que ella elija qué profundizar. Termina SIEMPRE con una última línea ' +
  'exactamente así: OPCIONES: <opción 1> | <opción 2> | <opción 3> (opciones de menos de 6 palabras sobre ' +
  'aspectos que podría querer profundizar).';

const EMOTION_LABEL = {
  angry: 'enojo', fear: 'miedo', happy: 'tranquilidad', sad: 'tristeza', surprise: 'sorpresa o confusión',
};

const NORMAS_MAX_CHARS = Number(process.env.NORMAS_MAX_CHARS) || 4500;
const CHUNK_MAX = 1800;
const STOP = new Set(('a al algo ante con como cual cuando de del donde el ella en es esta este esto la las le les lo los me mi mis '
  + 'muy no o para pero por puedo puede que se si sin sobre su sus te tengo tiene tu un una uno y ya yo si hay ser son fue').split(' '));

const normText = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const words = (s) => normText(s).split(' ').filter((w) => w.length > 2 && !STOP.has(w)).map((w) => w.replace(/(es|s)$/, ''));

function splitLarge(text) {
  if (text.length <= CHUNK_MAX) return [text];
  const out = []; let cur = '';
  for (const para of text.split(/\n{1,}/)) {
    if (cur && (cur + '\n' + para).length > CHUNK_MAX) { out.push(cur); cur = para; } else cur = cur ? cur + '\n' + para : para;
  }
  if (cur) out.push(cur);
  return out;
}

function loadNormaChunks(dir = path.join(__dirname, 'normas')) {
  try {
    const chunks = [];
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.txt')).sort()) {
      const src = f.replace(/\.txt$/, '');
      const text = fs.readFileSync(path.join(dir, f), 'utf8').trim();
      for (const part of text.split(/\n(?=\s*(?:ART[ÍI]CULO|Art[íi]culo)\s+\d+)/)) {
        for (const piece of splitLarge(part.trim())) {
          if (piece) chunks.push({ src, text: piece, tokens: new Set(words(piece)), art: (piece.match(/^\s*(?:ART[ÍI]CULO|Art[íi]culo)\s+(\d+)/) || [])[1] });
        }
      }
    }
    return chunks;
  } catch { return []; }
}
const CHUNKS = loadNormaChunks();

function selectNormas(query, chunks = CHUNKS, maxChars = NORMAS_MAX_CHARS) {
  if (!chunks.length) return '';
  const q = [...new Set(words(query || ''))];
  const artNums = [...String(query || '').matchAll(/art[ií]culo\s+(\d+)/gi)].map((m) => m[1]);
  const df = (w) => chunks.reduce((n, c) => n + (c.tokens.has(w) ? 1 : 0), 0);
  const scored = chunks.map((c) => {
    let sc = 0;
    for (const w of q) if (c.tokens.has(w)) sc += Math.log(1 + chunks.length / df(w));
    if (c.art && artNums.includes(c.art)) sc += 5;
    return { c, sc };
  }).filter((x) => x.sc > 0).sort((a, b) => b.sc - a.sc);
  let used = 0; const picked = [];
  for (const { c } of scored) {
    const len = c.text.length + c.src.length + 10;
    if (used + len > maxChars) continue;
    picked.push(c); used += len;
  }
  return picked.map((c) => `--- ${c.src} ---\n${c.text}`).join('\n\n');
}

function buildSystemPrompt(agent, { style, emotion, query } = {}) {
  const parts = [agent === 'lex' ? LEX : AMARIS];
  if (agent === 'lex') {
    const refs = selectNormas(query);
    if (refs) {
      parts.push('TEXTO DE REFERENCIA (fragmentos de la fuente oficial relacionados con la consulta). Cita artículos SOLO si aparecen aquí:\n' + refs);
    } else {
      parts.push('No tienes el texto de las normas a la mano para esta consulta: NO cites números de artículo ni transcribas texto de la ley; explica el derecho en términos generales e indica la entidad competente.');
    }
  }
  if (style === 'concise') parts.push(STYLE_CONCISE);
  if (agent === 'amaris' && EMOTION_LABEL[emotion]) {
    parts.push(
      `CONTEXTO: por la cámara o la voz se percibe que ella podría estar sintiendo ${EMOTION_LABEL[emotion]}. ` +
      'Tenlo en cuenta para el tono, pero NO menciones que la observas ni nombres la emoción.',
    );
  }
  return parts.join('\n\n');
}

module.exports = { buildSystemPrompt, selectNormas, loadNormaChunks, EMOTIONS: Object.keys(EMOTION_LABEL) };