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

function buildSystemPrompt(agent, { style, emotion } = {}) {
  const parts = [agent === 'lex' ? LEX : AMARIS];
  if (style === 'concise') parts.push(STYLE_CONCISE);
  if (agent === 'amaris' && EMOTION_LABEL[emotion]) {
    parts.push(
      `CONTEXTO: por la cámara se percibe que ella podría estar sintiendo ${EMOTION_LABEL[emotion]}. ` +
      'Tenlo en cuenta para el tono, pero NO menciones que la observas ni nombres la emoción.',
    );
  }
  return parts.join('\n\n');
}

module.exports = { buildSystemPrompt, EMOTIONS: Object.keys(EMOTION_LABEL) };
