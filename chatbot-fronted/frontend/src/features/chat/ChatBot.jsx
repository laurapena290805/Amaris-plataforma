import React, { useEffect, useRef, useState } from 'react';
import { authFetch, subscribeToAuthChanges } from '../../services/authService';
import HelpMap from '../help/Helpmap';

import AccountPanel from '../account/Accountpanel';
import { generateSessionId } from '../../utils/ids';
import { detectCrisis, CRISIS_REPLY } from '../safety/crisis';
import { FEEL_OPENERS, FEEL_TO_EMOTION, URGENT_REPLY, makeWelcome } from './chatContent';
import { splitOptions } from '../../utils/chatText';
import { deleteChatSession, requestChatReply } from '../../services/chatApi';
import { LEYES } from '../../data/leyes';
import { LeyDetail } from '../legal/LeyDetail';
import { LexChat } from '../legal/LexChat';
import { HomeView } from '../home/HomeView';
import { ChatView } from './ChatView';
import { RecursosView } from '../legal/RecursosView';

import '../../styles/App.css';
import { useCameraEmpathy } from '../emotion/useCameraEmpathy';
import TopNav from '../../components/layout/TopNav';
import EmergencyBar from '../../components/layout/EmergencyBar';
import SiteFooter from '../../components/layout/SiteFooter';

const ChatBot = () => {
  const [sessionId, setSessionId] = useState(generateSessionId);
  const [screen, setScreen] = useState('inicio');
  const [subScreen, setSubScreen] = useState(null);
  const [messages, setMessages] = useState(() => [makeWelcome()]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [detectedVoiceEmotion, setDetectedVoiceEmotion] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [showAccountPanel, setShowAccountPanel] = useState(false);
  const [relaxRequested, setRelaxRequested] = useState(false);
  const [conversations, setConversations] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [showHistory, setShowHistory] = useState(false);
  const [resumeDismissed, setResumeDismissed] = useState(false);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  const screenRef = useRef(screen);
  useEffect(() => { screenRef.current = screen; }, [screen]);
  useEffect(() => () => { if (abortRef.current) abortRef.current.abort(); }, []);

  const { lastEmotionRef, handleCameraEmotion } = useCameraEmpathy({ screenRef, showCamera, setShowCamera, setMessages, textareaRef });

  const safeExit = () => {
    try { sessionStorage.clear(); } catch {}
    window.location.replace('https://www.google.com');
  };

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges(setCurrentUser);
    return unsubscribe;
  }, []);

  const messagesRef     = useRef(messages);
  const streamSupportRef = useRef(null); 
  const abortRef        = useRef(null);
  const savedCountRef   = useRef(1);    
  const convIdRef       = useRef(null);
  const persistingRef   = useRef(false);
  const switchTokenRef  = useRef(0);
  const hadUserRef      = useRef(false);

  const loadConversations = async () => {
    try {
      const res = await authFetch('/conversations');
      if (res.ok) setConversations(await res.json());
    } catch { /* sin sesión o sin red: se ignora */ }
  };

  const persistPending = async () => {
    if (!currentUser || persistingRef.current) return;
    persistingRef.current = true;
    const token = switchTokenRef.current;
    let created = false;
    try {
      while (token === switchTokenRef.current) {
        const msgs = messagesRef.current;
        const firstStreaming = msgs.findIndex(m => m.streaming);          
        const upTo = firstStreaming === -1 ? msgs.length : firstStreaming;
        if (savedCountRef.current >= upTo) break;
        const batch = msgs
          .slice(savedCountRef.current, upTo)
          .filter(m => !m.transient)
          .map(m => ({ sender: m.sender, text: m.text }));

        if (batch.length) {
          let id = convIdRef.current;
          if (!id) {
            const r = await authFetch('/conversations', { method: 'POST', body: JSON.stringify({ sessionId }) });
            if (!r.ok) throw new Error('create');
            id = (await r.json()).id;
            if (token !== switchTokenRef.current) break;
            convIdRef.current = id;
            setConversationId(id);
            created = true;
          }
          const r2 = await authFetch(`/conversations/${id}/messages`, { method: 'POST', body: JSON.stringify({ messages: batch }) });
          if (!r2.ok) throw new Error('append');
        }
        if (token === switchTokenRef.current) savedCountRef.current = upTo;
      }
    } catch { /* se reintenta con el siguiente cambio */ }
    finally {
      if (token === switchTokenRef.current) persistingRef.current = false;
    }
    if (created) loadConversations();
  };

  useEffect(() => {
    messagesRef.current = messages;
    persistPending();
  }, [messages, currentUser]);

  const startNewConversation = () => {
    if (abortRef.current) abortRef.current.abort();
    setIsLoading(false);
    switchTokenRef.current += 1;
    persistingRef.current = false;
    convIdRef.current = null;
    savedCountRef.current = 1;
    lastEmotionRef.current = null;
    setConversationId(null);
    setSessionId(generateSessionId());
    setMessages([makeWelcome()]);
    setShowHistory(false);
    setResumeDismissed(true);
  };

  const openConversation = async (id) => {
    try {
      const res = await authFetch(`/conversations/${id}/messages`);
      if (!res.ok) throw new Error('open');
      const data = await res.json();
      const loaded = data.messages.map(m => ({ text: m.text, sender: m.sender }));
      const base = loaded.length ? loaded : [makeWelcome()];

      if (abortRef.current) abortRef.current.abort();
      setIsLoading(false);
      switchTokenRef.current += 1;
      persistingRef.current = false;
      convIdRef.current = id;
      savedCountRef.current = base.length;         
      lastEmotionRef.current = null;
      setConversationId(id);
      setSessionId(data.sessionId || id);
      
      setMessages([...base, {
        text: 'Qué bueno verte de nuevo. Retomamos donde lo dejamos. ¿Cómo te has sentido desde la última vez?',
        sender: 'bot', animate: true, transient: true,
      }]);
      setShowHistory(false);
    } catch {
      setMessages(prev => [...prev, { text: 'No pude abrir esa conversación. Intenta de nuevo.', sender: 'bot', transient: true }]);
    }
  };

  const deleteConversation = async (id) => {
    if (!window.confirm('¿Borrar esta conversación? No se podrá recuperar.')) return;
    try { await authFetch(`/conversations/${id}`, { method: 'DELETE' }); } catch {}
    if (id === convIdRef.current) startNewConversation();
    loadConversations();
  };

  const handleFeel = (key) => {
    navigate('apoyo');
    if (!FEEL_OPENERS[key]) return;
    lastEmotionRef.current = FEEL_TO_EMOTION[key];
    setMessages(prev => [...prev, { text: FEEL_OPENERS[key], sender: 'bot', chips: true, animate: true }]);
  };

  const goRelax = () => { navigate('apoyo'); setRelaxRequested(true); };

  const toggleHistory = () => {
    if (!currentUser) { setShowAccountPanel(true); return; }
    if (!showHistory) loadConversations();
    setShowHistory(v => !v);
  };

  useEffect(() => {
    if (currentUser) {
      hadUserRef.current = true;
      setResumeDismissed(false);
      loadConversations();
    } else {
      setConversations([]);
      if (hadUserRef.current) { hadUserRef.current = false; startNewConversation(); }
    }
  }, [currentUser]);

  const handleQuickReply = (q) => {
    if (q.urgent) {
      setMessages(prev => [...prev,
        { text: q.text, sender: 'user' },
        { text: URGENT_REPLY, sender: 'bot', animate: true },
      ]);
      return;
    }
    sendMessage(q.text);
  };

  const sendMessage = async (override) => {
    const userMessage = (typeof override === 'string' ? override : inputText).trim();
    if (!userMessage || isLoading) return;
    setInputText('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';

    if (detectCrisis(userMessage)) {
      setMessages(prev => [...prev,
        { text: userMessage, sender: 'user' },
        { text: CRISIS_REPLY, sender: 'bot', animate: true, crisis: true },
      ]);
      return;
    }

    const history = messagesRef.current.slice(-12).map(m => ({
      role: m.sender === 'user' ? 'user' : 'assistant',
      content: m.text,
    }));

    setMessages(prev => [...prev, { text: userMessage, sender: 'user' }]);
    setIsLoading(true);

    const token = switchTokenRef.current;
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    const sid = `s${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    let started = false;

    const showPartial = (raw) => {
      if (token !== switchTokenRef.current) return;
      const { text } = splitOptions(raw, false);
      if (!text) return;
      if (!started) {
        started = true;
        setMessages(prev => [...prev, { text, sender: 'bot', streaming: true, sid }]);
      } else {
        setMessages(prev => prev.map(m => (m.sid === sid ? { ...m, text } : m)));
      }
    };

    try {
      const payload = {
        message: userMessage, sessionId, emotion: lastEmotionRef.current,
        history, style: 'concise',
      };
      const { raw, streamed } = await requestChatReply({
        payload, signal: ctrl.signal, supportRef: streamSupportRef, onText: showPartial,
      });
      if (token !== switchTokenRef.current) return;
      if (!raw.trim()) throw new Error('empty');

      const { text, options } = splitOptions(raw, true);
      const finalMsg = { text: text || raw.trim(), sender: 'bot', followups: true, options };
      if (started) {
        setMessages(prev => prev.map(m => (m.sid === sid ? { ...m, ...finalMsg, streaming: false } : m)));
      } else {
        setMessages(prev => [...prev, { ...finalMsg, animate: !streamed }]);
      }
    } catch (e) {
      if (e.name === 'AbortError' || token !== switchTokenRef.current) return;
      if (started) {
        setMessages(prev => prev.map(m => (m.sid === sid ? { ...m, streaming: false } : m)));
      } else {
        const busy = e?.status === 429 || e?.response?.status === 429;
        setMessages(prev => [...prev, { text: busy ? 'Estás enviando muchos mensajes seguidos. Espera un momento e intenta de nuevo.' : 'Lo siento, hubo un error. Por favor intenta de nuevo.', sender: 'bot', transient: true }]);
      }
    } finally {
      if (token === switchTokenRef.current) {
        setIsLoading(false);
        setTimeout(() => textareaRef.current?.focus(), 60);
      }
    }
  };

  const clearHistory = async () => {
    if (convIdRef.current && !window.confirm('¿Borrar esta conversación? No se podrá recuperar.')) return;
    try { await deleteChatSession(sessionId); } catch {}
    if (convIdRef.current && currentUser) {
      try { await authFetch(`/conversations/${convIdRef.current}`, { method: 'DELETE' }); } catch {}
      loadConversations();
    }
    startNewConversation();
  };

  const handleKeyDown = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } };
  const handleTextareaChange = (e) => {
    setInputText(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, 100) + 'px';
  };

  const navigate = (id) => { setSubScreen(null); setShowCamera(false); setScreen(id); };

  const resumeConv = (currentUser && !resumeDismissed && !conversationId &&
                      messages.length === 1 && conversations.length > 0) ? conversations[0] : null;

  const renderContent = () => {
    if (subScreen?.type === 'ley') {
      const ley = LEYES.find(l => l.id === subScreen.id);
      return <LeyDetail ley={ley} onBack={() => setSubScreen(null)} onConsultar={() => setSubScreen('lex')} />;
    }
    if (subScreen === 'lex') return <LexChat onBack={() => setSubScreen(null)} />;
    if (screen === 'inicio') return <HomeView onGoChat={() => navigate('apoyo')} onGoLegal={() => navigate('recursos')} onGoMap={() => navigate('mapa')} onFeel={handleFeel} onRelax={goRelax} />;
    if (screen === 'mapa') return <HelpMap />;
    if (screen === 'apoyo') return <ChatView messages={messages} inputText={inputText} isLoading={isLoading} messagesEndRef={messagesEndRef} textareaRef={textareaRef} onSend={sendMessage} onInputChange={handleTextareaChange} onKeyDown={handleKeyDown} onClear={clearHistory} chatKey={sessionId} conversations={conversations} conversationId={conversationId} showHistory={showHistory} onToggleHistory={toggleHistory} onNew={startNewConversation} onOpen={openConversation} onDeleteConv={deleteConversation} resumeConv={resumeConv} onResume={openConversation} onDismissResume={() => setResumeDismissed(true)} onQuickReply={handleQuickReply} relaxRequested={relaxRequested} onRelaxHandled={() => setRelaxRequested(false)} showCamera={showCamera} setShowCamera={setShowCamera} onEmotionDetected={handleCameraEmotion} detectedVoiceEmotion={detectedVoiceEmotion} onVoiceEmotionDetected={setDetectedVoiceEmotion} onNeedLogin={() => setShowAccountPanel(true)} />;
    if (screen === 'recursos') return <RecursosView onSelectLey={(id) => setSubScreen({ type: 'ley', id })} onOpenLex={() => setSubScreen('lex')} />;
  };

  const activeNav = subScreen ? null : screen;

  return (
    <div className="shell">
      <a className="skip-link" href="#contenido">Saltar al contenido</a>
      <TopNav activeNav={activeNav} currentUser={currentUser} onNavigate={navigate} onOpenAccount={() => setShowAccountPanel(true)} onSafeExit={safeExit} />

      <EmergencyBar currentUser={currentUser} onOpenAccount={() => setShowAccountPanel(true)} />

      <main id="contenido" tabIndex={-1} className="main-content">
        {renderContent()}
      </main>

      <SiteFooter />

      {showAccountPanel && (
        <AccountPanel user={currentUser} onClose={() => setShowAccountPanel(false)} />
      )}
    </div>
  );
};

export default ChatBot;