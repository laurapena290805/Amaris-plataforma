
export const LEYES = [
  {
    id: 'ley1257', codigo: 'Ley 1257', año: '2008', emoji: '🛡️', color: 'purple',
    titulo: 'Norma de sensibilización, prevención y sanción',
    resumen: 'Norma fundamental que reconoce la violencia contra la mujer como una violación de los derechos humanos. Establece medidas de sensibilización, prevención y sanción para todas las formas de violencia y define las rutas de atención institucional.',
    derechos: ['Recibir atención integral en salud, justicia y protección','Acceder a medidas de protección inmediata','Recibir información sobre tus derechos y rutas de atención','No ser revictimizada por ninguna institución','Recibir orientación jurídica gratuita','Ser atendida con privacidad y confidencialidad'],
    medidas: ['Medida de protección: prohíbe al agresor acercarse o comunicarse contigo','Desalojo del agresor del hogar si conviven','Custodia provisional de tus hijos/as','Prohibición al agresor de enajenar bienes','Suspensión de la tenencia de armas del agresor'],
    donde: [{ entidad: 'Comisaría de Familia', desc: 'Primera instancia para medidas de protección' },{ entidad: 'Fiscalía General (URI)', desc: 'Denuncia penal, disponible 24 horas' },{ entidad: 'ICBF', desc: 'Cuando hay menores involucrados' },{ entidad: 'Línea 155', desc: 'Orientación gratuita, 24 horas' }],
  },
  {
    id: 'ley1719', codigo: 'Ley 1719', año: '2014', emoji: '⚖️', color: 'teal',
    titulo: 'Acceso a la justicia para víctimas de violencia sexual',
    resumen: 'Garantiza el acceso a la justicia para víctimas de violencia sexual. Establece medidas de asistencia, atención y reparación integral, y prohíbe explícitamente la revictimización.',
    derechos: ['Recibir atención médica de urgencia SIN necesidad de denuncia previa','Anticoncepción de emergencia y profilaxis para VIH (gratuitas)','Acompañamiento psicosocial desde el primer momento','No ser obligada a confrontar al agresor','Protección de tu identidad durante el proceso judicial','Reparación integral: rehabilitación, indemnización, garantías de no repetición'],
    medidas: ['Atención en urgencias dentro de las primeras 72 horas','Preservación de evidencias por parte del personal médico','Valoración por Medicina Legal sin costo','Asignación de defensor público si no tienes abogado','Medidas cautelares contra el agresor durante el proceso'],
    donde: [{ entidad: 'Urgencias de cualquier hospital o clínica', desc: 'Obligados a atender, sin importar EPS' },{ entidad: 'Medicina Legal (INMLCF)', desc: 'Valoración forense gratuita' },{ entidad: 'URI - Fiscalía', desc: 'Denuncia penal disponible 24 horas' },{ entidad: 'Línea 123', desc: 'Emergencias policiales inmediatas' }],
  },
  {
    id: 'ley1761', codigo: 'Ley 1761', año: '2015', emoji: '🌹', color: 'rose',
    titulo: 'Ley Rosa Elvira Cely — Feminicidio',
    resumen: 'Crea el delito autónomo de feminicidio como la máxima expresión de violencia de género. Agrava las penas y visibiliza la gravedad de la violencia basada en género.',
    derechos: ['Las familias de víctimas tienen derecho a verdad, justicia y reparación','Acceso a un abogado o defensor público para el proceso penal','Medidas de protección reforzadas cuando hay riesgo de feminicidio','El Estado debe investigar de oficio sin necesidad de denuncia de familiares','Acceso a programas de asistencia y apoyo para familiares sobrevivientes'],
    medidas: ['Pena de 250 a 500 meses de prisión para el feminicida','El proceso penal continúa aunque la víctima retire la denuncia','Valoración de riesgo obligatoria en casos de violencia extrema','Coordinación entre Fiscalía, Policía y Comisarías de Familia','Agravantes: si hay menores presentes, si hay armas, si hay sevicia'],
    donde: [{ entidad: 'Fiscalía General — URI', desc: 'Denuncia del delito de feminicidio' },{ entidad: 'Policía Nacional', desc: 'Atención inmediata, línea 123' },{ entidad: 'Observatorio de Feminicidios', desc: 'Documentación y seguimiento' },{ entidad: 'Defensoría del Pueblo', desc: 'Acompañamiento a familias' }],
  },
  {
    id: 'ley1959', codigo: 'Ley 1959', año: '2019', emoji: '💊', color: 'amber',
    titulo: 'Ley Natalia Ponce de León — Ácidos y sustancias corrosivas',
    resumen: 'Agrava las penas para delitos cometidos con ácidos o sustancias corrosivas. Establece una ruta integral de atención con énfasis en la no revictimización y la reparación.',
    derechos: ['Atención médica especializada e inmediata, gratuita','Cirugías reconstructivas cubiertas por el sistema de salud','Acompañamiento psicológico y psiquiátrico de largo plazo','Reparación económica e integral','Protección de identidad y privacidad durante el proceso'],
    medidas: ['Pena de 12 a 20 años de prisión por este delito','Si hay desfiguración, la pena aumenta hasta 25 años','Prohibición de venta sin control de ácidos concentrados','Atención en urgencias sin barreras administrativas','Medidas de protección preventivas para casos de amenaza'],
    donde: [{ entidad: 'Urgencias hospitalarias', desc: 'Atención inmediata obligatoria' },{ entidad: 'URI - Fiscalía', desc: 'Denuncia penal prioritaria' },{ entidad: 'Ministerio de Salud', desc: 'Gestión de atención especializada' },{ entidad: 'Línea 123 / 155', desc: 'Emergencias y orientación' }],
  },
  {
    id: 'res0459', codigo: 'Res. 0459', año: '2012', emoji: '🏥', color: 'blue',
    titulo: 'Protocolo de atención integral a víctimas de violencia sexual',
    resumen: 'Establece el protocolo que debe activarse en los primeros momentos tras una agresión sexual. Define responsabilidades claras para los sectores salud, justicia y protección.',
    derechos: ['Atención médica inmediata sin importar si denuncias o no','Confidencialidad total de tu información médica y del caso','Acompañante de tu elección durante todo el proceso','Información clara sobre cada procedimiento antes de realizarlo','Consentimiento informado obligatorio para cualquier intervención','Atención diferencial según tu identidad étnica, edad o condición'],
    medidas: ['Atención en salud dentro de las primeras 72 horas','Anticoncepción de emergencia (hasta 72 horas)','Profilaxis para VIH y otras ITS (hasta 72 horas)','Recolección de evidencias forenses con tu consentimiento','Remisión a atención psicológica especializada','Activación automática de ruta de protección'],
    donde: [{ entidad: 'Cualquier IPS o EPS', desc: 'Obligadas a activar el protocolo "Código Rosa"' },{ entidad: 'Secretaría de Salud de Tuluá', desc: 'Carrera 10 No. 25-50 — Tel: 6022339224' },{ entidad: 'Hospital Tomás Uribe Uribe', desc: 'Urgencias 24 horas' },{ entidad: 'Línea 155 Mujer', desc: 'Orientación gratuita y confidencial' }],
  },
  {
    id: 'c055', codigo: 'Sentencia C-055', año: '2022', emoji: '⚕️', color: 'green',
    titulo: 'Despenalización del aborto — Corte Constitucional',
    resumen: 'La Corte Constitucional despenalizó el aborto en Colombia hasta la semana 24 de gestación. Después sigue siendo legal en las tres causales históricas.',
    derechos: ['Interrumpir voluntariamente el embarazo hasta la semana 24, sin ninguna causal','Después de semana 24: por violación, malformación grave del feto, o riesgo para la madre','Ser atendida sin demoras ni barreras administrativas (máximo 5 días)','No ser obligada a presentar denuncia para acceder a la IVE en caso de violación','Acompañamiento psicológico antes y después del procedimiento','Confidencialidad absoluta de tu información'],
    medidas: ['Las EPS e IPS están obligadas a prestar el servicio','No pueden exigir autorización de pareja, familia o tutor','No pueden imponer períodos de reflexión ni consultas adicionales','La objeción de conciencia no puede usarse para negar el servicio','Si la IPS objeta, debe remitir de inmediato a otra que sí atienda'],
    donde: [{ entidad: 'Tu EPS o cualquier IPS', desc: 'Están obligadas a prestarlo' },{ entidad: 'Profamilia', desc: 'Atención especializada en salud sexual' },{ entidad: 'Línea 155', desc: 'Orientación sobre ruta de IVE' },{ entidad: 'Mesa por la Vida', desc: 'Acompañamiento y orientación' }],
  },
];

export const LEY_SECCIONES = [
  { id: 'derechos', titulo: 'Tus derechos' },
  { id: 'medidas',  titulo: 'Medidas disponibles' },
  { id: 'donde',    titulo: '¿A dónde ir?' },
];

export const TEMAS_LEGALES = [
  { id: 'mujer',       label: 'Violencia contra la mujer',        ids: ['ley1257'] },
  { id: 'sexual',      label: 'Violencia sexual',                 ids: ['ley1719', 'res0459'] },
  { id: 'feminicidio', label: 'Feminicidio',                      ids: ['ley1761'] },
  { id: 'acido',       label: 'Ácidos y sustancias corrosivas',   ids: ['ley1959'] },
  { id: 'aborto',      label: 'Aborto (Sentencia C-055)',         ids: ['c055'] },
];
