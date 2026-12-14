export const EMOTION_MESSAGES_VOICE = {
  angry:    'Tu voz refleja enojo o tensión. Es normal sentir eso. Respira, estoy aquí contigo.',
  fear:     'Escucho angustia en tu voz. Estás en un lugar seguro, puedes hablar con calma.',
  sad:      'Tu voz me dice que estás pasando un momento difícil. No tienes que enfrentarlo sola.',
  surprise: 'Pareces sorprendida o desconcertada. Tómate tu tiempo, aquí estoy.',
  happy:    'Escucho que estás bien. ¿En qué puedo ayudarte hoy?',
};

export const QUICK_REPLIES = [
  { label: 'Quiero contarte lo que pasó',  text: 'Quiero contarte lo que me pasó.' },
  { label: 'Necesito saber mis derechos',  text: 'Necesito saber cuáles son mis derechos.' },
  { label: 'Quiero saber cómo denunciar',  text: '¿Cómo puedo denunciar?' },
  { label: 'Solo quiero desahogarme',      text: 'Solo necesito desahogarme, ¿me puedes escuchar?' },
  { label: 'Necesito calmarme un momento', text: '', relax: true },
  { label: 'Estoy en peligro ahora',       text: 'Estoy en peligro ahora.', urgent: true },
];

export const DEFAULT_FOLLOWUPS = ['Cuéntame más', '¿Qué pasos puedo seguir?', 'Prefiero hablar de otra cosa'];

export const URGENT_REPLY = 'Gracias por decírmelo. Si estás en peligro inmediato, llama ahora a la Línea 123 (Policía) o a la Línea 155 (orientación para mujeres). También puedes tocar el botón rojo SOS, arriba a la izquierda, para avisar a tu contacto de emergencia. Si puedes, busca un lugar seguro o a alguien de confianza. Cuando estés a salvo, aquí sigo contigo.';

export const FEEL_TO_EMOTION = { triste: 'sad', miedo: 'fear', enojo: 'angry', confusion: 'surprise', calma: 'happy' };

export const FEEL_OPENERS = {
  triste:    'Gracias por decírmelo. Sentir tristeza está bien, y no tienes que explicarlo todo ahora. Puedes contarme lo que quieras, o decirme cómo te sientes en una sola palabra. Aquí hay espacio para ti.',
  miedo:     'Gracias por confiar en mí. Antes que nada: ¿te sientes segura en este momento? Si estás en peligro, toca el botón SOS de arriba o llama a la Línea 123. Si puedes, cuéntame qué está pasando, a tu ritmo.',
  enojo:     'Tiene sentido sentir enojo: es una reacción legítima frente a lo que a veces se vive. Si quieres, cuéntame qué pasó; o, si prefieres, te explico tus derechos y las opciones que tienes. Tú decides por dónde empezamos.',
  confusion: 'Es normal sentirse confundida; a veces todo llega junto. Podemos ir con calma y ordenar las cosas paso a paso. ¿Prefieres contarme qué ha pasado, o que te explique cuáles son tus derechos?',
  calma:     'Me alegra que hoy haya un poco de calma. Si quieres, podemos aprovecharla para resolver dudas sobre tus derechos y los recursos disponibles, o simplemente conversar. ¿Cómo puedo acompañarte?',
};

export const SUSTAIN_MS     = 20000;

export const SUSTAIN_GAP_MS = 6000;

export const COOLDOWN_MS    = 60000;

export const EMPATHY_OPENERS = {
  fear:     'Hola, soy Amaris y siempre te acompaño. Aquí puedes hablar con calma, a tu ritmo, sin tener que explicarlo todo. Antes que nada: ¿te sientes segura en este momento? Si estás en peligro ahora, toca el botón SOS de arriba o llama a la Línea 155.',
  sad:      'Hola, soy Amaris y siempre te acompaño. No necesitas tener las palabras exactas: puedes contarme lo que quieras, o decirme cómo te sientes en una sola palabra. Aquí hay espacio para ti, sin prisa.',
  angry:    'Hola, soy Amaris y siempre te acompaño. Lo que estés viviendo o sintiendo es válido. Si quieres, cuéntame qué ha pasado; o, si prefieres, puedo explicarte tus derechos y las opciones que tienes. Tú decides por dónde empezamos.',
  surprise: 'Hola, soy Amaris y siempre te acompaño. Si hay algo que te inquieta, te confunde o te tomó por sorpresa, podemos revisarlo juntas con calma. ¿Quieres contarme qué está pasando?',
  happy:    'Hola, soy Amaris y siempre te acompaño. Estoy aquí para conversar de lo que quieras o resolver dudas sobre tus derechos y los recursos disponibles. ¿Cómo puedo acompañarte hoy?',
};

export const makeWelcome = () => ({
  text: '¡Hola! Soy Amaris, tu asistente virtual. Estoy aquí para acompañarte y darte información sobre violencia de género y tus derechos. ¿En qué puedo ayudarte hoy?',
  sender: 'bot',
  chips: true,
});
