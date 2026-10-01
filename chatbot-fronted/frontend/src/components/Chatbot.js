import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import './ChatBot.css';
import EmotionCamera from './EmotionCamera';
import EmotionVoice from './EmotionVoice';
import AccountPanel from './Accountpanel';
import { subscribeToAuthChanges } from './authService';

const generateSessionId = () => `session_${Date.now()}_${Math.random().toString(36).slice(2)}`;

const AmarisLogo = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M20 4C20 4 14 10 14 18C14 22 16.5 25 20 26C23.5 25 26 22 26 18C26 10 20 4 20 4Z" fill="#6b4fa8"/>
    <path d="M20 26C20 26 12 22 8 16C6 13 7 9 10 8C13 7 16 10 18 14" fill="#9b7ec8" opacity="0.8"/>
    <path d="M20 26C20 26 28 22 32 16C34 13 33 9 30 8C27 7 24 10 22 14" fill="#9b7ec8" opacity="0.8"/>
  </svg>
);

const Icon = {
  Send:     () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>,
  Back:     () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>,
  Check:    () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
  Arrow:    () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>,
  Phone:    () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.99 12 19.79 19.79 0 0 1 1.93 3.36 2 2 0 0 1 3.9 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 8.91a16 16 0 0 0 6 6l1.07-1.07a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>,
  Scale:    () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>,
  Heart:    () => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1.5"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>,
  Map:      () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/></svg>,
  Shield:   () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
  Trash:    () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>,
  Settings: () => <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>,
  User:     () => <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
};

// ── DATOS LEGALES ──────────────────────────────────────────────────────────────
const LEYES = [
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

const SYSTEM_LEGAL = `Eres Lex, una asistente jurídica virtual especializada EXCLUSIVAMENTE en derechos de mujeres víctimas de violencia en Colombia.
Tu conocimiento abarca: Ley 1257 de 2008, Ley 1719 de 2014, Ley 1761 de 2015, Ley 1959 de 2019, Resolución 0459 de 2012, Sentencia C-055 de 2022.
REGLAS: Solo respondes sobre estos temas. En español, con calidez y claridad. Siempre menciona a qué entidad acudir. Si es urgente, incluye números de emergencia. Nunca das consejos médicos o psicológicos. Completa siempre tus respuestas.`;

// ── LEX CHAT ──────────────────────────────────────────────────────────────────
const LexChat = ({ onBack }) => {
  const [messages, setMessages] = useState([
    { text: 'Hola, soy Lex, tu asistente jurídica. Puedo orientarte sobre tus derechos según las leyes colombianas, cómo denunciar, qué medidas de protección puedes pedir y a dónde acudir. ¿En qué puedo ayudarte?', sender: 'bot' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);
  const taRef = useRef(null);
  const history = useRef([]);
  const API_KEY = process.env.REACT_APP_GEMINI_API_KEY || "AIzaSyDqttYMntc0CRvO6DkWPIiZiRlotNH4Jfs";

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput('');
    if (taRef.current) taRef.current.style.height = 'auto';
    setMessages(prev => [...prev, { text, sender: 'user' }]);
    setLoading(true);
    history.current.push({ role: 'user', parts: [{ text }] });
    if (history.current.length > 12) history.current.splice(0, history.current.length - 12);
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`,
        { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ system_instruction: { parts: [{ text: SYSTEM_LEGAL }] }, contents: history.current, generationConfig: { temperature: 0.5, maxOutputTokens: 4096, topP: 0.9 } }) }
      );
      const data = await res.json();
      const botText = data.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || 'Lo siento, no pude procesar tu consulta.';
      history.current.push({ role: 'model', parts: [{ text: botText }] });
      setMessages(prev => [...prev, { text: botText, sender: 'bot' }]);
    } catch {
      setMessages(prev => [...prev, { text: 'Hubo un error de conexión. Por favor intenta de nuevo.', sender: 'bot' }]);
      history.current.pop();
    } finally { setLoading(false); }
  };

  const handleKey = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } };
  const handleChange = (e) => { setInput(e.target.value); e.target.style.height = 'auto'; e.target.style.height = Math.min(e.target.scrollHeight, 80) + 'px'; };
  const suggestions = ['¿Cómo pido una medida de protección?', '¿Puedo denunciar sin pruebas?', '¿Qué es la Ley 1257?'];

  return (
    <div className="view-panel anim-in lex-chat-view">
      <div className="view-topbar">
        <button className="back-btn" onClick={onBack}><Icon.Back /> Volver a Recursos</button>
        <div className="agent-status-pill">
          <span className="online-dot" />
          <span className="lex-mini-av">L</span>
          Lex · Asistente jurídica
        </div>
      </div>
      <div className="chat-messages-wrap">
        {messages.map((m, i) => (
          <div key={i} className={`msg-row ${m.sender}`}>
            {m.sender === 'bot' && <span className="msg-av lex-av-dot">L</span>}
            <div className="bubble">{m.text}</div>
          </div>
        ))}
        {loading && <div className="msg-row bot"><span className="msg-av lex-av-dot">L</span><div className="bubble typing-b"><span/><span/><span/></div></div>}
        <div ref={endRef} />
      </div>
      <div className="suggestions-row">
        {suggestions.map((s, i) => <button key={i} className="chip" onClick={() => { setInput(s); taRef.current?.focus(); }}>{s}</button>)}
      </div>
      <div className="input-row">
        <textarea ref={taRef} value={input} onChange={handleChange} onKeyDown={handleKey} placeholder="Escribe tu consulta legal..." disabled={loading} rows={1} />
        <button className="send-btn" onClick={send} disabled={loading || !input.trim()}><Icon.Send /></button>
      </div>
    </div>
  );
};

// ── LEY DETAIL ────────────────────────────────────────────────────────────────
const LeyDetail = ({ ley, onBack, onConsultar }) => {
  const [tab, setTab] = useState('derechos');
  return (
    <div className="view-panel anim-in">
      <div className="view-topbar">
        <button className="back-btn" onClick={onBack}><Icon.Back /> Volver a Recursos</button>
        <div className="emergency-pills-row">
          <a href="tel:155" className="emerg-small"><Icon.Phone /> Línea 155</a>
          <a href="tel:123" className="emerg-small"><Icon.Phone /> Línea 123</a>
        </div>
      </div>

      <div className={`ley-hero-banner ley-${ley.color}`}>
        <div className="ley-hero-text">
          <span className="ley-code-badge">{ley.codigo} · {ley.año}</span>
          <h2>{ley.titulo}</h2>
          <p>{ley.resumen}</p>
        </div>
        <span className="ley-hero-emoji">{ley.emoji}</span>
      </div>

      <div className="tabs-row">
        {['derechos', 'medidas', 'donde'].map(t => (
          <button key={t} className={`tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {t === 'derechos' ? '✓ Tus derechos' : t === 'medidas' ? '⚡ Medidas disponibles' : '📍 ¿A dónde ir?'}
          </button>
        ))}
      </div>

      <div className="tab-content">
        {tab === 'derechos' && (
          <ul className="rights-list">
            {ley.derechos.map((d, i) => (
              <li key={i} className="rights-item"><span className="check-circle"><Icon.Check /></span><span>{d}</span></li>
            ))}
          </ul>
        )}
        {tab === 'medidas' && (
          <ul className="rights-list">
            {ley.medidas.map((m, i) => (
              <li key={i} className="rights-item"><span className="dot-marker" /><span>{m}</span></li>
            ))}
          </ul>
        )}
        {tab === 'donde' && (
          <div className="donde-grid">
            {ley.donde.map((d, i) => (
              <div key={i} className="donde-card">
                <p className="donde-ent">{d.entidad}</p>
                <p className="donde-desc">{d.desc}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="ley-footer-row">
        <p className="ley-footer-text">¿Tienes dudas sobre esta ley en tu caso específico?</p>
        <button className="primary-cta-btn" onClick={onConsultar}>Consultar con Lex <Icon.Arrow /></button>
      </div>
    </div>
  );
};

// ── HOME VIEW ─────────────────────────────────────────────────────────────────
const HomeView = ({ onGoChat, onGoLegal }) => (
  <div className="view-panel anim-in home-view">
    <div className="home-hero-section">
      <h1>Estamos aquí para ti</h1>
      <p>Un espacio seguro diseñado para escucharte, protegerte y guiarte. No estás sola.</p>
    </div>

    <div className="home-cards-grid">
      <div className="home-card card-emotional">
        <div className="home-card-inner">
          <div className="hcard-icon hcard-icon-purple"><Icon.Heart /></div>
          <div>
            <h3>Apoyo Emocional</h3>
            <p>Conversa con profesionales capacitadas para escucharte sin juicios.</p>
          </div>
        </div>
        <button className="hcard-cta" onClick={onGoChat}>Hablar ahora <Icon.Arrow /></button>
      </div>

      <div className="home-card card-legal">
        <div className="home-card-inner">
          <div className="hcard-icon hcard-icon-teal"><Icon.Scale /></div>
          <div>
            <h3>Asistencia Legal</h3>
            <p>Conoce tus derechos y recibe orientación jurídica gratuita.</p>
          </div>
        </div>
        <button className="hcard-cta" onClick={onGoLegal}>Ver servicios <Icon.Arrow /></button>
      </div>

      <div className="home-card card-map">
        <div className="home-card-inner">
          <div className="hcard-icon hcard-icon-blue"><Icon.Map /></div>
          <div>
            <h3>Centros de Ayuda</h3>
            <p>Encuentra los puntos de atención y refugios más cercanos a tu ubicación.</p>
          </div>
        </div>
        <button className="hcard-cta">Explorar el mapa <Icon.Arrow /></button>
      </div>
    </div>

    <div className="home-quote-card">
      <AmarisLogo size={22} />
      <blockquote>"Toda gran travesía comienza con la valentía de pedir ayuda. Tu bienestar es nuestra prioridad."</blockquote>
    </div>
  </div>
);

// ── CHAT VIEW ─────────────────────────────────────────────────────────────────
const EMOTION_MESSAGES = {
  angry:    'Noto que puedes estar sintiéndote enojada o frustrada. Es completamente válido. Estoy aquí para escucharte con calma.',
  fear:     'Parece que estás experimentando miedo o angustia. Quiero que sepas que estás en un espacio seguro.',
  sad:      'Parece que estás triste. No tienes que pasar por esto sola. Cuéntame cómo te sientes.',
  surprise: 'Pareces sorprendida. Tómate el tiempo que necesites, aquí estoy.',
  happy:    'Me alegra verte bien. ¿En qué puedo ayudarte hoy?',
};

const EMOTION_MESSAGES_VOICE = {
  angry:    'Tu voz refleja enojo o tensión. Es normal sentir eso. Respira, estoy aquí contigo.',
  fear:     'Escucho angustia en tu voz. Estás en un lugar seguro, puedes hablar con calma.',
  sad:      'Tu voz me dice que estás pasando un momento difícil. No tienes que enfrentarlo sola.',
  surprise: 'Pareces sorprendida o desconcertada. Tómate tu tiempo, aquí estoy.',
  happy:    'Escucho que estás bien. ¿En qué puedo ayudarte hoy?',
};

const ChatView = ({ messages, inputText, isLoading, messagesEndRef, textareaRef, onSend, onInputChange, onKeyDown, onClear, detectedEmotion, onEmotionDetected, detectedVoiceEmotion, onVoiceEmotionDetected }) => {
  const [showCamera, setShowCamera] = useState(false);
  const [showVoice,  setShowVoice]  = useState(false);

  return (
    <div className="view-panel chat-view-panel anim-in">
      <div className="view-topbar">
        <div className="agent-status-pill">
          <span className="online-dot" />
          <div className="amaris-mini-logo"><AmarisLogo size={16} /></div>
          Amaris · Asistente virtual
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button
            className="ghost-icon-btn"
            onClick={() => setShowCamera(v => !v)}
            title={showCamera ? 'Cerrar cámara' : 'Activar reconocimiento de emociones'}
            style={{ color: showCamera ? '#6b4fa8' : undefined }}
          >
            📷 {showCamera ? 'Cerrar cámara' : 'Cámara'}
          </button>
          <button
            className="ghost-icon-btn"
            onClick={() => setShowVoice(v => !v)}
            title={showVoice ? 'Cerrar voz' : 'Activar reconocimiento de voz'}
            style={{ color: showVoice ? '#6b4fa8' : undefined }}
          >
            🎙 {showVoice ? 'Cerrar voz' : 'Voz'}
          </button>
          <button className="ghost-icon-btn" onClick={onClear} title="Borrar historial"><Icon.Trash /> Borrar historial</button>
        </div>
      </div>

      {/* Panel de cámara */}
      {showCamera && (
        <div style={{ padding: '0 16px 12px' }}>
          <EmotionCamera onEmotionDetected={(data) => { onEmotionDetected(data); }} />
          {detectedEmotion?.emotion && (
            <div style={{ marginTop: 10, padding: '10px 14px', borderRadius: 10, background: '#f3eeff', borderLeft: '4px solid #6b4fa8', fontSize: 13, color: '#4a3570', lineHeight: 1.5 }}>
              <strong>Amaris nota:</strong> {EMOTION_MESSAGES[detectedEmotion.emotion]}
            </div>
          )}
        </div>
      )}

      {/* Panel de voz */}
      {showVoice && (
        <div style={{ padding: '0 16px 12px' }}>
          <EmotionVoice onEmotionDetected={(data) => { onVoiceEmotionDetected(data); }} />
          {detectedVoiceEmotion?.emotion && (
            <div style={{ marginTop: 10, padding: '10px 14px', borderRadius: 10, background: '#f3eeff', borderLeft: '4px solid #0288D1', fontSize: 13, color: '#4a3570', lineHeight: 1.5 }}>
              <strong>Amaris escucha:</strong> {EMOTION_MESSAGES_VOICE[detectedVoiceEmotion.emotion]}
            </div>
          )}
        </div>
      )}

      <div className="chat-messages-wrap">
        {messages.map((msg, i) => (
          <div key={i} className={`msg-row ${msg.sender}`}>
            {msg.sender === 'bot' && <span className="msg-av amaris-msg-av"><AmarisLogo size={15} /></span>}
            <div className="bubble">{msg.text}</div>
          </div>
        ))}
        {isLoading && (
          <div className="msg-row bot">
            <span className="msg-av amaris-msg-av"><AmarisLogo size={15} /></span>
            <div className="bubble typing-b"><span/><span/><span/></div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="input-row">
        <textarea ref={textareaRef} value={inputText} onChange={onInputChange} onKeyDown={onKeyDown} placeholder="Escribe un mensaje..." disabled={isLoading} rows={1} />
        <button className="send-btn" onClick={onSend} disabled={isLoading || !inputText.trim()}><Icon.Send /></button>
      </div>
    </div>
  );
};

// ── RECURSOS VIEW ─────────────────────────────────────────────────────────────
const RecursosView = ({ onSelectLey, onOpenLex }) => (
  <div className="view-panel anim-in">
    <div className="recursos-top-row">
      <div>
        <h2 className="view-title">Mis derechos</h2>
        <p className="view-subtitle">Conoce las leyes que te protegen. Selecciona una tarjeta para ver tus derechos, medidas y rutas de atención.</p>
      </div>
      <button className="lex-access-btn" onClick={onOpenLex}>
        <span className="lex-access-av">L</span>
        <div>
          <p className="lex-access-title">Consultar con Lex</p>
          <p className="lex-access-sub">Asistente jurídica</p>
        </div>
      </button>
    </div>

    <div className="leyes-grid">
      {LEYES.map(ley => (
        <button key={ley.id} className={`ley-card ley-${ley.color}`} onClick={() => onSelectLey(ley.id)}>
          <div className="ley-card-header">
            <span className="ley-card-emoji">{ley.emoji}</span>
            <span className="ley-card-code">{ley.codigo} · {ley.año}</span>
          </div>
          <p className="ley-card-title">{ley.titulo}</p>
          <p className="ley-card-preview">{ley.resumen.slice(0, 88)}…</p>
          <span className="ley-card-cta">Ver mis derechos <Icon.Arrow /></span>
        </button>
      ))}
    </div>

    <div className="legal-disclaimer">
      <Icon.Shield />
      <p>Esta información es orientativa. Para asesoría personalizada usa el chat con <strong>Lex</strong> o llama a la <strong>Línea 155</strong> (gratuita, 24 horas).</p>
    </div>
  </div>
);

// ── MAIN COMPONENT ────────────────────────────────────────────────────────────
const ChatBot = () => {
  const [sessionId] = useState(generateSessionId);
  const [screen, setScreen] = useState('inicio');
  const [subScreen, setSubScreen] = useState(null);
  const [messages, setMessages] = useState([
    { text: '¡Hola! Soy Amaris, tu asistente virtual. Estoy aquí para ayudarte con información sobre violencia sexual, violencia reproductiva y tus derechos. ¿En qué puedo ayudarte hoy?', sender: 'bot' }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [detectedEmotion,      setDetectedEmotion]      = useState(null);
  const [detectedVoiceEmotion, setDetectedVoiceEmotion] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [showAccountPanel, setShowAccountPanel] = useState(false);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges(setCurrentUser);
    return unsubscribe;
  }, []);

  const sendMessage = async () => {
    const userMessage = inputText.trim();
    if (!userMessage || isLoading) return;
    setInputText('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
    setMessages(prev => [...prev, { text: userMessage, sender: 'user' }]);
    setIsLoading(true);
    try {
      const response = await axios.post('http://localhost:5000/api/chat', { message: userMessage, sessionId });
      setMessages(prev => [...prev, { text: response.data.response, sender: 'bot' }]);
    } catch {
      setMessages(prev => [...prev, { text: 'Lo siento, hubo un error. Por favor intenta de nuevo.', sender: 'bot' }]);
    } finally { setIsLoading(false); }
  };

  const clearHistory = async () => {
    try { await axios.delete(`http://localhost:5000/api/chat/${sessionId}`); } catch {}
    setMessages([{ text: '¡Hola de nuevo! ¿En qué puedo ayudarte?', sender: 'bot' }]);
  };

  const handleKeyDown = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } };
  const handleTextareaChange = (e) => {
    setInputText(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, 100) + 'px';
  };

  const navigate = (id) => { setSubScreen(null); setScreen(id); };

  const renderContent = () => {
    if (subScreen?.type === 'ley') {
      const ley = LEYES.find(l => l.id === subScreen.id);
      return <LeyDetail ley={ley} onBack={() => setSubScreen(null)} onConsultar={() => setSubScreen({ type: 'lex' })} />;
    }
    if (subScreen === 'lex') return <LexChat onBack={() => setSubScreen(null)} />;
    if (screen === 'inicio') return <HomeView onGoChat={() => navigate('apoyo')} onGoLegal={() => navigate('recursos')} />;
    if (screen === 'apoyo') return <ChatView messages={messages} inputText={inputText} isLoading={isLoading} messagesEndRef={messagesEndRef} textareaRef={textareaRef} onSend={sendMessage} onInputChange={handleTextareaChange} onKeyDown={handleKeyDown} onClear={clearHistory} detectedEmotion={detectedEmotion} onEmotionDetected={setDetectedEmotion} detectedVoiceEmotion={detectedVoiceEmotion} onVoiceEmotionDetected={setDetectedVoiceEmotion} />;
    if (screen === 'recursos') return <RecursosView onSelectLey={(id) => setSubScreen({ type: 'ley', id })} onOpenLex={() => setSubScreen('lex')} />;
  };

  const activeNav = subScreen ? null : screen;

  return (
    <div className="shell">
      <header className="top-nav">
        <div className="nav-brand" onClick={() => navigate('inicio')} style={{ cursor: 'pointer' }}>
          <AmarisLogo size={26} />
          <span className="brand-name">Amaris</span>
        </div>
        <nav className="nav-links">
          {[{ id: 'inicio', label: 'Inicio' }, { id: 'apoyo', label: 'Apoyo' }, { id: 'recursos', label: 'Recursos' }].map(item => (
            <button key={item.id} className={`nav-link ${activeNav === item.id ? 'nav-active' : ''}`} onClick={() => navigate(item.id)}>
              {item.label}
            </button>
          ))}
        </nav>
        <div className="nav-actions">
          <button
            className="nav-icon-btn"
            onClick={() => setShowAccountPanel(true)}
            title={currentUser ? 'Mi cuenta y contactos de emergencia' : 'Iniciar sesión / Registrarme'}
            style={{ position: 'relative' }}
          >
            <Icon.User />
            {currentUser && (
              <span style={{
                position: 'absolute', top: -1, right: -1, width: 8, height: 8,
                borderRadius: '50%', background: '#4caf50', border: '2px solid #fff',
              }} />
            )}
          </button>
          <button className="nav-icon-btn"><Icon.Settings /></button>
          <button className="exit-btn"><Icon.Shield /> Salida Rápida</button>
        </div>
      </header>

      <div className="emergency-bar">
        <span className="emerg-label">EMERGENCIA 24/7</span>
        <div className="emerg-btns">
          <a href="tel:112" className="emerg-btn">Comisaría de Familia</a>
          <a href="tel:123" className="emerg-btn">Línea 123 — Policía</a>
          <a href="tel:155" className="emerg-btn emerg-primary"><Icon.Phone /> Línea 155 — Mujer</a>
          {!currentUser && (
            <button
              className="emerg-btn"
              onClick={() => setShowAccountPanel(true)}
              style={{ cursor: 'pointer', border: 'none' }}
              title="Registra un contacto de confianza para que la app pueda avisarle en caso de emergencia"
            >
              🆘 Configura tu contacto de emergencia
            </button>
          )}
        </div>
      </div>

      <main className="main-content">
        {renderContent()}
      </main>

      {showAccountPanel && (
        <AccountPanel user={currentUser} onClose={() => setShowAccountPanel(false)} />
      )}
    </div>
  );
};

export default ChatBot;