import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import './ChatBot.css';

const generateSessionId = () => `session_${Date.now()}_${Math.random().toString(36).slice(2)}`;

const AmarisLogo = () => (
  <svg width="24" height="24" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M20 4C20 4 14 10 14 18C14 22 16.5 25 20 26C23.5 25 26 22 26 18C26 10 20 4 20 4Z" fill="#8B5CF6"/>
    <path d="M20 26C20 26 12 22 8 16C6 13 7 9 10 8C13 7 16 10 18 14" fill="#A78BFA" opacity="0.7"/>
    <path d="M20 26C20 26 28 22 32 16C34 13 33 9 30 8C27 7 24 10 22 14" fill="#A78BFA" opacity="0.7"/>
  </svg>
);

// ── DATOS LEGALES ──────────────────────────────────────────────────────────────
const LEYES = [
  {
    id: 'ley1257',
    codigo: 'Ley 1257',
    año: '2008',
    titulo: 'Norma de sensibilización, prevención y sanción',
    resumen: 'Norma fundamental que reconoce la violencia contra la mujer como una violación de los derechos humanos. Establece medidas de sensibilización, prevención y sanción para todas las formas de violencia y define las rutas de atención institucional.',
    derechos: [
      'Recibir atención integral en salud, justicia y protección',
      'Acceder a medidas de protección inmediata',
      'Recibir información sobre tus derechos y rutas de atención',
      'No ser revictimizada por ninguna institución',
      'Recibir orientación jurídica gratuita',
      'Ser atendida con privacidad y confidencialidad',
    ],
    medidas: [
      'Medida de protección: prohíbe al agresor acercarse o comunicarse contigo',
      'Desalojo del agresor del hogar si conviven',
      'Custodia provisional de tus hijos/as',
      'Prohibición al agresor de enajenar bienes',
      'Suspensión de la tenencia de armas del agresor',
    ],
    donde: [
      { entidad: 'Comisaría de Familia', desc: 'Primera instancia para medidas de protección' },
      { entidad: 'Fiscalía General (URI)', desc: 'Denuncia penal, disponible 24 horas' },
      { entidad: 'ICBF', desc: 'Cuando hay menores involucrados' },
      { entidad: 'Línea 155', desc: 'Orientación gratuita, 24 horas' },
    ],
  },
  {
    id: 'ley1719',
    codigo: 'Ley 1719',
    año: '2014',
    titulo: 'Acceso a la justicia para víctimas de violencia sexual',
    resumen: 'Garantiza el acceso a la justicia para víctimas de violencia sexual. Establece medidas de asistencia, atención y reparación integral, y prohíbe explícitamente la revictimización.',
    derechos: [
      'Recibir atención médica de urgencia SIN necesidad de denuncia previa',
      'Anticoncepción de emergencia y profilaxis para VIH (gratuitas)',
      'Acompañamiento psicosocial desde el primer momento',
      'No ser obligada a confrontar al agresor',
      'Protección de tu identidad durante el proceso judicial',
      'Reparación integral: rehabilitación, indemnización, garantías de no repetición',
    ],
    medidas: [
      'Atención en urgencias dentro de las primeras 72 horas',
      'Preservación de evidencias por parte del personal médico',
      'Valoración por Medicina Legal sin costo',
      'Asignación de defensor público si no tienes abogado',
      'Medidas cautelares contra el agresor durante el proceso',
    ],
    donde: [
      { entidad: 'Urgencias de cualquier hospital o clínica', desc: 'Obligados a atender, sin importar EPS' },
      { entidad: 'Medicina Legal (INMLCF)', desc: 'Valoración forense gratuita' },
      { entidad: 'URI - Fiscalía', desc: 'Denuncia penal disponible 24 horas' },
      { entidad: 'Línea 123', desc: 'Emergencias policiales inmediatas' },
    ],
  },
  {
    id: 'ley1761',
    codigo: 'Ley 1761',
    año: '2015',
    titulo: 'Ley Rosa Elvira Cely — Feminicidio',
    resumen: 'Crea el delito autónomo de feminicidio como la máxima expresión de violencia de género. Agrava las penas y visibiliza la gravedad de la violencia basada en género.',
    derechos: [
      'Las familias de víctimas tienen derecho a verdad, justicia y reparación',
      'Acceso a un abogado o defensor público para el proceso penal',
      'Medidas de protección reforzadas cuando hay riesgo de feminicidio',
      'El Estado debe investigar de oficio sin necesidad de denuncia de familiares',
      'Acceso a programas de asistencia y apoyo para familiares sobrevivientes',
    ],
    medidas: [
      'Pena de 250 a 500 meses de prisión para el feminicida',
      'El proceso penal continúa aunque la víctima retire la denuncia',
      'Valoración de riesgo obligatoria en casos de violencia extrema',
      'Coordinación entre Fiscalía, Policía y Comisarías de Familia',
      'Agravantes: si hay menores presentes, si hay armas, si hay sevicia',
    ],
    donde: [
      { entidad: 'Fiscalía General — URI', desc: 'Denuncia del delito de feminicidio' },
      { entidad: 'Policía Nacional', desc: 'Atención inmediata, línea 123' },
      { entidad: 'Observatorio de Feminicidios', desc: 'Documentación y seguimiento' },
      { entidad: 'Defensoría del Pueblo', desc: 'Acompañamiento a familias' },
    ],
  },
  {
    id: 'ley1959',
    codigo: 'Ley 1959',
    año: '2019',
    titulo: 'Ley Natalia Ponce de León — Ácidos y sustancias corrosivas',
    resumen: 'Agrava las penas para delitos cometidos con ácidos o sustancias corrosivas. Establece una ruta integral de atención con énfasis en la no revictimización y la reparación.',
    derechos: [
      'Atención médica especializada e inmediata, gratuita',
      'Cirugías reconstructivas cubiertas por el sistema de salud',
      'Acompañamiento psicológico y psiquiátrico de largo plazo',
      'Reparación económica e integral',
      'Protección de identidad y privacidad durante el proceso',
    ],
    medidas: [
      'Pena de 12 a 20 años de prisión por este delito',
      'Si hay desfiguración, la pena aumenta hasta 25 años',
      'Prohibición de venta sin control de ácidos concentrados',
      'Atención en urgencias sin barreras administrativas',
      'Medidas de protección preventivas para casos de amenaza',
    ],
    donde: [
      { entidad: 'Urgencias hospitalarias', desc: 'Atención inmediata obligatoria' },
      { entidad: 'URI - Fiscalía', desc: 'Denuncia penal prioritaria' },
      { entidad: 'Ministerio de Salud', desc: 'Gestión de atención especializada' },
      { entidad: 'Línea 123 / 155', desc: 'Emergencias y orientación' },
    ],
  },
  {
    id: 'res0459',
    codigo: 'Resolución 0459',
    año: '2012',
    titulo: 'Protocolo de atención integral a víctimas de violencia sexual',
    resumen: 'Establece el protocolo que debe activarse en los primeros momentos tras una agresión sexual. Define responsabilidades claras para los sectores salud, justicia y protección.',
    derechos: [
      'Atención médica inmediata sin importar si denuncias o no',
      'Confidencialidad total de tu información médica y del caso',
      'Acompañante de tu elección durante todo el proceso',
      'Información clara sobre cada procedimiento antes de realizarlo',
      'Consentimiento informado obligatorio para cualquier intervención',
      'Atención diferencial según tu identidad étnica, edad o condición',
    ],
    medidas: [
      'Atención en salud dentro de las primeras 72 horas',
      'Anticoncepción de emergencia (hasta 72 horas)',
      'Profilaxis para VIH y otras ITS (hasta 72 horas)',
      'Recolección de evidencias forenses con tu consentimiento',
      'Remisión a atención psicológica especializada',
      'Activación automática de ruta de protección',
    ],
    donde: [
      { entidad: 'Cualquier IPS o EPS', desc: 'Obligadas a activar el protocolo "Código Rosa"' },
      { entidad: 'Secretaría de Salud de Tuluá', desc: 'Carrera 10 No. 25-50 — Tel: 6022339224' },
      { entidad: 'Hospital Tomás Uribe Uribe', desc: 'Urgencias 24 horas' },
      { entidad: 'Línea 155 Mujer', desc: 'Orientación gratuita y confidencial' },
    ],
  },
  {
    id: 'c055',
    codigo: 'Sentencia C-055',
    año: '2022',
    titulo: 'Despenalización del aborto — Corte Constitucional',
    resumen: 'La Corte Constitucional despenalizó el aborto en Colombia hasta la semana 24 de gestación. Después sigue siendo legal en las tres causales históricas.',
    derechos: [
      'Interrumpir voluntariamente el embarazo hasta la semana 24, sin ninguna causal',
      'Después de semana 24: por violación, malformación grave del feto, o riesgo para la madre',
      'Ser atendida sin demoras ni barreras administrativas (máximo 5 días)',
      'No ser obligada a presentar denuncia para acceder a la IVE en caso de violación',
      'Acompañamiento psicológico antes y después del procedimiento',
      'Confidencialidad absoluta de tu información',
    ],
    medidas: [
      'Las EPS e IPS están obligadas a prestar el servicio',
      'No pueden exigir autorización de pareja, familia o tutor',
      'No pueden imponer períodos de reflexión ni consultas adicionales',
      'La objeción de conciencia no puede usarse para negar el servicio',
      'Si la IPS objeta, debe remitir de inmediato a otra que sí atienda',
    ],
    donde: [
      { entidad: 'Tu EPS o cualquier IPS', desc: 'Están obligadas a prestarlo' },
      { entidad: 'Profamilia', desc: 'Atención especializada en salud sexual' },
      { entidad: 'Línea 155', desc: 'Orientación sobre ruta de IVE' },
      { entidad: 'Mesa por la Vida', desc: 'Acompañamiento y orientación' },
    ],
  },
];

// ── SYSTEM PROMPT JURÍDICO ─────────────────────────────────────────────────────
const SYSTEM_LEGAL = `Eres Lex, una asistente jurídica virtual especializada EXCLUSIVAMENTE en derechos de mujeres víctimas de violencia en Colombia.

Tu conocimiento abarca:
- Ley 1257 de 2008 (violencia contra la mujer)
- Ley 1719 de 2014 (violencia sexual y acceso a justicia)
- Ley 1761 de 2015 (feminicidio - Ley Rosa Elvira Cely)
- Ley 1959 de 2019 (ácidos y sustancias corrosivas)
- Resolución 0459 de 2012 (protocolo atención violencia sexual)
- Sentencia C-055 de 2022 (despenalización del aborto hasta semana 24)
- Medidas de protección, rutas de denuncia, Comisarías de Familia, Fiscalía, ICBF
- Líneas de atención: 155 (Línea Mujer), 123 (Policía), URI (Fiscalía)

REGLAS ABSOLUTAS:
1. Solo respondes preguntas sobre estos temas legales. Nada más.
2. Respondes en español, con calidez, claridad y sin lenguaje técnico innecesario.
3. Siempre menciona a qué entidad puede acudir la mujer y cómo hacerlo.
4. Si la situación parece urgente, incluye los números de emergencia al final.
5. Si te preguntan algo fuera de tu especialidad responde exactamente: "Solo puedo orientarte en temas legales relacionados con violencia contra la mujer en Colombia. ¿Tienes alguna duda sobre tus derechos o cómo denunciar?"
6. Nunca das consejos médicos ni psicológicos específicos, solo jurídicos.
7. Completa siempre tus respuestas, nunca las cortes.`;

// ── MINI CHAT JURÍDICO ─────────────────────────────────────────────────────────
const LegalChat = () => {
  const [messages, setMessages] = useState([
    { text: 'Hola, soy Lex, tu asistente jurídica. Puedo orientarte sobre tus derechos según las leyes colombianas, cómo denunciar, qué medidas de protección puedes pedir y a dónde acudir. ¿En qué puedo ayudarte?', sender: 'bot' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);
  const taRef = useRef(null);
  const history = useRef([]);
  const API_KEY = process.env.REACT_APP_GEMINI_API_KEY;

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
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: SYSTEM_LEGAL }] },
            contents: history.current,
            generationConfig: { temperature: 0.5, maxOutputTokens: 4096, topP: 0.9 },
          }),
        }
      );
      const data = await res.json();
      const botText = data.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('')
        || 'Lo siento, no pude procesar tu consulta. Por favor intenta de nuevo.';
      history.current.push({ role: 'model', parts: [{ text: botText }] });
      setMessages(prev => [...prev, { text: botText, sender: 'bot' }]);
    } catch {
      setMessages(prev => [...prev, { text: 'Hubo un error de conexión. Por favor intenta de nuevo.', sender: 'bot' }]);
      history.current.pop();
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  };

  const handleChange = (e) => {
    setInput(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, 80) + 'px';
  };

  const suggestions = ['¿Cómo pido una medida de protección?', '¿Puedo denunciar sin pruebas?', '¿Qué es la Ley 1257?'];

  return (
    <div className="legal-chat">
      <div className="legal-chat-header">
        <div className="legal-chat-avatar">L</div>
        <div>
          <p className="legal-chat-name">Lex — Asistente jurídica</p>
          <p className="legal-chat-status">Orientación legal · Leyes colombianas</p>
        </div>
      </div>

      <div className="legal-chat-messages">
        {messages.map((m, i) => (
          <div key={i} className={`lc-row ${m.sender}`}>
            <div className="lc-bubble">{m.text}</div>
          </div>
        ))}
        {loading && (
          <div className="lc-row bot">
            <div className="lc-bubble lc-typing"><span /><span /><span /></div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="legal-chat-suggestions">
        {suggestions.map((s, i) => (
          <button key={i} className="lc-suggestion" onClick={() => { setInput(s); taRef.current?.focus(); }}>
            {s}
          </button>
        ))}
      </div>

      <div className="legal-chat-input">
        <textarea
          ref={taRef}
          value={input}
          onChange={handleChange}
          onKeyDown={handleKey}
          placeholder="Escribe tu consulta legal..."
          disabled={loading}
          rows={1}
        />
        <button className="lc-send" onClick={send} disabled={loading || !input.trim()}>➤</button>
      </div>
    </div>
  );
};

// ── MÓDULO LEGAL ───────────────────────────────────────────────────────────────
const LegalModule = ({ onBack }) => {
  const [selected, setSelected] = useState(null);
  const [activeTab, setActiveTab] = useState('derechos');
  const [showChat, setShowChat] = useState(false);

  if (showChat) {
    return (
      <div className="legal-module">
        <button className="legal-back-btn" onClick={() => setShowChat(false)}>← Volver a mis derechos</button>
        <LegalChat />
      </div>
    );
  }

  if (selected) {
    const ley = LEYES.find(l => l.id === selected);
    return (
      <div className="legal-detail">
        <button className="legal-back-btn" onClick={() => { setSelected(null); setActiveTab('derechos'); }}>
          ← Volver
        </button>
        <div className="legal-detail-header">
          <span className="legal-badge">{ley.codigo} · {ley.año}</span>
          <h2 className="legal-detail-title">{ley.titulo}</h2>
          <p className="legal-detail-resumen">{ley.resumen}</p>
        </div>

        <div className="legal-tabs">
          {['derechos', 'medidas', 'donde'].map(tab => (
            <button
              key={tab}
              className={`legal-tab-btn ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab === 'derechos' ? 'Tus derechos' : tab === 'medidas' ? 'Medidas disponibles' : '¿A dónde ir?'}
            </button>
          ))}
        </div>

        <div className="legal-tab-content">
          {activeTab === 'derechos' && (
            <ul className="legal-list">
              {ley.derechos.map((d, i) => (
                <li key={i} className="legal-list-item">
                  <span className="legal-check">✓</span><span>{d}</span>
                </li>
              ))}
            </ul>
          )}
          {activeTab === 'medidas' && (
            <ul className="legal-list">
              {ley.medidas.map((m, i) => (
                <li key={i} className="legal-list-item">
                  <span className="legal-dot" /><span>{m}</span>
                </li>
              ))}
            </ul>
          )}
          {activeTab === 'donde' && (
            <div className="legal-donde-grid">
              {ley.donde.map((d, i) => (
                <div key={i} className="legal-donde-card">
                  <p className="legal-donde-entidad">{d.entidad}</p>
                  <p className="legal-donde-desc">{d.desc}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="legal-detail-cta">
          <p className="legal-cta-text">¿Tienes dudas sobre esta ley en tu caso específico?</p>
          <button className="legal-cta-btn" onClick={() => { setSelected(null); setShowChat(true); }}>
            Consultar con Lex →
          </button>
        </div>

        <div className="legal-emergency-strip">
          <span>¿Necesitas ayuda ahora?</span>
          <a href="tel:155" className="legal-emergency-link">Línea 155</a>
          <a href="tel:123" className="legal-emergency-link">Línea 123</a>
        </div>
      </div>
    );
  }

  return (
    <div className="legal-module">
      <div className="legal-module-header">
        <button className="legal-back-btn" onClick={onBack}>← Volver al chat</button>
        <div className="legal-module-top-row">
          <div>
            <h1 className="legal-module-title">Mis derechos</h1>
            <p className="legal-module-subtitle">
              Conoce las leyes que te protegen. Toca cualquier tarjeta para ver tus derechos, medidas disponibles y a dónde acudir.
            </p>
          </div>
          <button className="legal-lex-btn" onClick={() => setShowChat(true)}>
            <span className="legal-lex-avatar">L</span>
            <div>
              <p className="legal-lex-title">Consultar con Lex</p>
              <p className="legal-lex-sub">Asistente jurídica</p>
            </div>
          </button>
        </div>
      </div>

      <div className="legal-cards-grid">
        {LEYES.map(ley => (
          <button key={ley.id} className="legal-card" onClick={() => setSelected(ley.id)}>
            <span className="legal-badge">{ley.codigo} · {ley.año}</span>
            <p className="legal-card-title">{ley.titulo}</p>
            <p className="legal-card-preview">{ley.resumen.slice(0, 90)}…</p>
            <span className="legal-card-arrow">Ver mis derechos →</span>
          </button>
        ))}
      </div>

      <div className="legal-nota">
        <p>Esta información es orientativa. Para asesoría personalizada usa el chat con <strong>Lex</strong> o llama a la <strong>Línea 155</strong> (gratuita, 24 horas).</p>
      </div>
    </div>
  );
};

// ── COMPONENTE PRINCIPAL ───────────────────────────────────────────────────────
const ChatBot = () => {
  const [sessionId] = useState(generateSessionId);
  const [screen, setScreen] = useState('chat');
  const [messages, setMessages] = useState([
    { text: '¡Hola! Soy Amaris, tu asistente virtual. Estoy aquí para ayudarte con información sobre violencia sexual, violencia reproductiva y tus derechos. ¿En qué puedo ayudarte hoy?', sender: 'bot' }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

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
    } finally {
      setIsLoading(false);
    }
  };

  const clearHistory = async () => {
    try { await axios.delete(`http://localhost:5000/api/chat/${sessionId}`); } catch {}
    setMessages([{ text: '¡Hola de nuevo! ¿En qué puedo ayudarte?', sender: 'bot' }]);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const handleTextareaChange = (e) => {
    setInputText(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, 100) + 'px';
  };

  return (
    <div className="shell">
      <header className="top-header">
        <AmarisLogo />
        <span className="header-title">AMARIS</span>
      </header>
      <div className="body">
        <aside className="sidebar">
          <div className="sidebar-brand"><AmarisLogo /><span>AMARIS</span></div>
          <p className="sidebar-tagline">Un espacio seguro para ti</p>
          <div className="illustration-placeholder" />
          <div className="sidebar-actions">
            <button className="btn-primary" onClick={() => setScreen('chat')}>Hablar ahora</button>
            <button className="btn-secondary">Rutas de atención</button>
          </div>
          <nav className="sidebar-nav">
            <button onClick={() => setScreen('chat')}><span className="nav-icon">⌂</span> Inicio</button>
            <button className={screen === 'legal' ? 'nav-active' : ''} onClick={() => setScreen('legal')}>
              <span className="nav-icon">⚖</span> Mis derechos
            </button>
            <button onClick={clearHistory}><span className="nav-icon">🗑</span> Borrar historial</button>
            <button><span className="nav-icon">↩</span> Cerrar sesión</button>
          </nav>
        </aside>

        <main className="main">
          <div className="emergency-bar">
            <button className="emergency-btn">Comisaría de familia</button>
            <button className="emergency-btn">Línea 123 – Policía Nacional</button>
            <button className="emergency-btn highlighted">Contacto de emergencia</button>
          </div>

          {screen === 'legal' && (
            <div className="legal-screen">
              <LegalModule onBack={() => setScreen('chat')} />
            </div>
          )}

          {screen === 'chat' && (
            <div className="chat-panel">
              <div className="chat-topbar">
                <button className="topbar-btn">←</button>
                <div className="topbar-spacer" />
                <button className="topbar-btn">📎</button>
                <button className="topbar-btn">⋮</button>
              </div>
              <div className="messages-area">
                {messages.map((msg, i) => (
                  <div key={i} className={`msg-row ${msg.sender}`}>
                    <div className="bubble">{msg.text}</div>
                  </div>
                ))}
                {isLoading && (
                  <div className="msg-row bot">
                    <div className="bubble typing"><span /><span /><span /></div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
              <div className="input-bar">
                <button className="icon-btn">＋</button>
                <button className="icon-btn">☺</button>
                <button className="icon-btn">≡</button>
                <textarea
                  ref={textareaRef}
                  value={inputText}
                  onChange={handleTextareaChange}
                  onKeyDown={handleKeyDown}
                  placeholder="Escribe un mensaje..."
                  disabled={isLoading}
                  rows={1}
                />
                <button className="send-btn" onClick={sendMessage} disabled={isLoading || !inputText.trim()}>➤</button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default ChatBot;