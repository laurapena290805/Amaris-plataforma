import React, { useEffect, useRef, useState } from 'react';
import { generateSessionId } from '../../utils/ids';
import { askLex } from '../../services/chatApi';
import { Icon } from '../../components/common/Icons';

export const LexChat = ({ onBack }) => {
  const [messages, setMessages] = useState([
    { text: 'Hola, soy Lex, tu asistente jurídica. Puedo orientarte sobre tus derechos según las leyes colombianas, cómo denunciar, qué medidas de protección puedes pedir y a dónde acudir. ¿En qué puedo ayudarte?', sender: 'bot' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);
  const taRef = useRef(null);
  const sessionRef = useRef(generateSessionId());

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput('');
    if (taRef.current) taRef.current.style.height = 'auto';
    setMessages(prev => [...prev, { text, sender: 'user' }]);
    setLoading(true);
    try {
      const botText = await askLex({ message: text, sessionId: sessionRef.current });
      setMessages(prev => [...prev, { text: botText || 'Lo siento, no pude procesar tu consulta.', sender: 'bot' }]);
    } catch (e) {
      const busy = e?.response?.status === 429;
      setMessages(prev => [...prev, { text: busy ? 'Estás enviando muchos mensajes seguidos. Espera un momento e intenta de nuevo.' : 'Hubo un error de conexión. Por favor intenta de nuevo.', sender: 'bot' }]);
    } finally { setLoading(false); }
  };

  const handleKey = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } };
  const handleChange = (e) => { setInput(e.target.value); e.target.style.height = 'auto'; e.target.style.height = Math.min(e.target.scrollHeight, 80) + 'px'; };
  const suggestions = ['¿Cómo pido una medida de protección?', '¿Puedo denunciar sin pruebas?', '¿Qué es la Ley 1257?'];

  return (
    <div className="view-panel anim-in lex-chat-view">
      <h1 className="sr-only">Lex: asistente jurídica</h1>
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
