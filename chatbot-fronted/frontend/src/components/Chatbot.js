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

const ChatBot = () => {
  const [sessionId] = useState(generateSessionId);
  const [messages, setMessages] = useState([
    { text: '¡Hola! Soy Amaris, tu asistente virtual. Estoy aquí para ayudarte. ¿En qué puedo ayudarte hoy?', sender: 'bot' }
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

      {/* HEADER */}
      <header className="top-header">
        <AmarisLogo />
        <span className="header-title">AMARIS</span>
      </header>

      <div className="body">

        {/* SIDEBAR */}
        <aside className="sidebar">
          <div className="sidebar-brand">
            <AmarisLogo />
            <span>AMARIS</span>
          </div>
          <p className="sidebar-tagline">Un espacio seguro para ti</p>

          {/* Espacio reservado para imagen/ilustración */}
          <div className="illustration-placeholder" />

          <div className="sidebar-actions">
            <button className="btn-primary">Hablar ahora</button>
            <button className="btn-secondary">Rutas de atención</button>
          </div>

          <nav className="sidebar-nav">
            <button><span className="nav-icon">⌂</span> Inicio</button>
            <button><span className="nav-icon">⚖</span> Mis derechos</button>
            <button onClick={clearHistory}><span className="nav-icon">🗑</span> Borrar historial</button>
            <button><span className="nav-icon">↩</span> Cerrar sesión</button>
          </nav>
        </aside>

        {/* MAIN */}
        <main className="main">

          {/* BARRA DE EMERGENCIA */}
          <div className="emergency-bar">
            <button className="emergency-btn">Comisaría de familia</button>
            <button className="emergency-btn">Línea 123 – Policía Nacional</button>
            <button className="emergency-btn highlighted">Contacto de emergencia</button>
          </div>

          {/* PANEL CHAT */}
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
                  <div className="bubble typing">
                    <span /><span /><span />
                  </div>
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
              <button className="send-btn" onClick={sendMessage} disabled={isLoading || !inputText.trim()}>
                ➤
              </button>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
};

export default ChatBot;