export const LINEA_SALUD_MENTAL = '106';

const normalizar = (t) =>
  String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();

const PATRONES = [
  /\b(quiero|quisiera|necesito|me quiero|me gustaria|deseo)\s+(morir|morirme|suicidar|suicidarme|matarme|desaparecer para siempre)\b/,
  /\b(voy a|pienso|pensando en|estoy pensando en|he pensado en|planeo)\s+(suicidarme|matarme|quitarme la vida|acabar con mi vida|terminar con mi vida|hacerme dano)\b/,
  /\b(ya )?no quiero (seguir )?(vivir|viviendo|estar viva|existir)\b/,
  /\bquitarme la vida\b/,
  /\bacabar con mi vida\b/,
  /\bterminar con mi vida\b/,
  /\bme (quiero|voy a|podria|deberia) (matar|suicidar)\b/,
  /\bsuicid(io|arme|ar)\b/,
  /\bojala (me muriera|no despertar|no me despertara)\b/,
  /\bmejor (estaria|estuviera) muerta\b/,
  /\b(no|ya no) (vale|merece) la pena vivir\b/,
  /\bno vale la pena (seguir )?(vivir|viviendo)\b/,
  /\bquiero (dejar de existir|acabar con todo)\b/,
  /\bhacerme dano\b/,
  /\bcortarme las venas\b/,
];

export function detectCrisis(texto) {
  const t = normalizar(texto);
  if (!t) return false;
  return PATRONES.some((re) => re.test(t));
}

export const CRISIS_REPLY =
  'Gracias por contármelo; lo que sientes importa y no tienes que cargarlo sola. ' +
  'Si en este momento piensas en hacerte daño o en quitarte la vida, por favor busca ayuda ahora: ' +
  `llama a la Línea ${LINEA_SALUD_MENTAL} (orientación en salud mental, todos los días) o a la Línea 123 si hay peligro inmediato, ` +
  'y si puedes, no te quedes sola: busca a una persona de confianza que esté cerca. ' +
  'Abajo puedes llamar directamente o avisar a tu contacto de emergencia. ' +
  'Yo sigo aquí contigo; si quieres, cuéntame qué está pasando.';
