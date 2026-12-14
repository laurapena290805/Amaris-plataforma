import React, { useEffect, useState } from 'react';
import RelaxPanel from '../relax/Relaxpanel';
import EmotionCamera from '../emotion/EmotionCamera';
import EmotionVoice from '../emotion/EmotionVoice';
import { AmarisLogo, Icon } from '../../components/common/Icons';
import { formatConvDate } from '../../utils/format';
import { DEFAULT_FOLLOWUPS, EMOTION_MESSAGES_VOICE, QUICK_REPLIES } from './chatContent';
import { BotText } from './BotText';
import CrisisActions from '../safety/CrisisActions';

const H = {
  panel: { margin: '0 16px 12px', padding: 14, background: '#fff', border: '1px solid #e3dcf5', borderRadius: 12, boxShadow: '0 4px 14px rgba(122,63,209,0.12)' },
  head: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, fontSize: 14, color: 'var(--text-1)' },
  close: { background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-3)', fontSize: 14 },
  newBtn: { width: '100%', padding: '9px 12px', marginBottom: 8, borderRadius: 10, border: '1px dashed #6b4fa8', background: 'var(--purple-xlt)', color: 'var(--purple)', fontWeight: 600, cursor: 'pointer', fontSize: 13 },
  empty: { fontSize: 13, color: 'var(--text-3)', padding: '8px 2px' },
  item: (active) => ({ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6, borderRadius: 10, border: `1px solid ${active ? 'var(--purple)' : 'var(--border)'}`, background: active ? 'var(--purple-xlt)' : '#fff' }),
  itemMain: { flex: 1, textAlign: 'left', background: 'transparent', border: 'none', padding: '9px 12px', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 2, fontSize: 13, color: 'var(--text-1)' },
  meta: { fontSize: 11, color: 'var(--text-3)' },
  del: { background: 'transparent', border: 'none', cursor: 'pointer', padding: '6px 10px', fontSize: 14, opacity: 0.7 },
  note: { fontSize: 11, color: 'var(--text-3)', marginTop: 8 },
  resume: { margin: '0 16px 12px', padding: '12px 14px', background: 'var(--purple-xlt)', borderLeft: '4px solid #6b4fa8', borderRadius: 10, fontSize: 13, color: 'var(--text-2)', lineHeight: 1.5 },
  resumeBtns: { display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' },
  yes: { padding: '7px 14px', borderRadius: 999, border: 'none', background: 'var(--purple)', color: '#fff', fontWeight: 600, fontSize: 12.5, cursor: 'pointer' },
  no: { padding: '7px 14px', borderRadius: 999, border: '1px solid #c9bde6', background: '#fff', color: 'var(--purple)', fontSize: 12.5, cursor: 'pointer' },
  chips: { display: 'flex', flexWrap: 'wrap', gap: 8, margin: '4px 0 10px 38px' },
  chip: (urgent) => ({ padding: '8px 14px', borderRadius: 999, fontSize: 13, cursor: 'pointer', border: `1px solid ${urgent ? 'var(--rose)' : 'var(--purple-light)'}`, background: urgent ? 'var(--rose-light)' : '#fff', color: urgent ? '#b3264f' : 'var(--purple)' }),
};

export const ChatView = ({
  messages, inputText, isLoading, messagesEndRef, textareaRef, onSend, onInputChange, onKeyDown,
  onClear, showCamera, setShowCamera, onEmotionDetected, detectedVoiceEmotion, onVoiceEmotionDetected,
  chatKey, conversations, conversationId, showHistory, onToggleHistory,
  onNew, onOpen, onDeleteConv, resumeConv, onResume, onDismissResume, onQuickReply,
  relaxRequested, onRelaxHandled, onNeedLogin,
}) => {
  const [showVoice,  setShowVoice]  = useState(false);
  const [showRelax,  setShowRelax]  = useState(false);
  const scrollBottom = () => messagesEndRef.current?.scrollIntoView({ block: 'end' });

  useEffect(() => {
    if (relaxRequested) { setShowRelax(true); if (onRelaxHandled) onRelaxHandled(); }
  }, [relaxRequested]);

  return (
    <div className="view-panel chat-view-panel anim-in">
      <h1 className="sr-only">Apoyo: conversación con Amaris</h1>
      <div className="view-topbar">
        <div className="agent-status-pill">
          <span className="online-dot" />
          <div className="amaris-mini-logo"><AmarisLogo size={16} /></div>
          Amaris · Asistente virtual
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <button className="ghost-icon-btn" onClick={onNew} title="Empezar una conversación nueva">➕ Nueva</button>
          <button
            className="ghost-icon-btn"
            onClick={onToggleHistory}
            title="Ver y retomar tus conversaciones"
            style={{ color: showHistory ? 'var(--purple)' : undefined }}
          >
            🗂 Conversaciones
          </button>
          <button
            className="ghost-icon-btn"
            onClick={() => setShowRelax(v => !v)}
            title="Un momento para respirar y centrarte"
            style={{ color: showRelax ? 'var(--purple)' : undefined }}
          >
            🌿 Relajarme
          </button>
          <button
            className="ghost-icon-btn"
            onClick={() => setShowCamera(v => !v)}
            title={showCamera ? 'Cerrar cámara' : 'Activar reconocimiento de emociones'}
            style={{ color: showCamera ? 'var(--purple)' : undefined }}
          >
            📷 {showCamera ? 'Cerrar cámara' : 'Cámara'}
          </button>
          <button
            className="ghost-icon-btn"
            onClick={() => setShowVoice(v => !v)}
            title={showVoice ? 'Cerrar voz' : 'Activar reconocimiento de voz'}
            style={{ color: showVoice ? 'var(--purple)' : undefined }}
          >
            🎙 {showVoice ? 'Cerrar voz' : 'Voz'}
          </button>
          <button className="ghost-icon-btn" onClick={onClear} title="Borrar esta conversación"><Icon.Trash /> Borrar</button>
        </div>
      </div>

      {/* Historial de conversaciones */}
      {showHistory && (
        <div style={H.panel}>
          <div style={H.head}>
            <strong>Tus conversaciones</strong>
            <button style={H.close} onClick={onToggleHistory} aria-label="Cerrar">✕</button>
          </div>
          <button style={H.newBtn} onClick={onNew}>➕ Nueva conversación</button>
          {conversations.length === 0 && <div style={H.empty}>Aún no tienes conversaciones guardadas.</div>}
          {conversations.map((c) => (
            <div key={c.id} style={H.item(c.id === conversationId)}>
              <button style={H.itemMain} onClick={() => onOpen(c.id)}>
                <span>{formatConvDate(c.updatedAt)}</span>
                <span style={H.meta}>{c.messageCount} mensajes{c.id === conversationId ? ' · actual' : ''}</span>
              </button>
              <button style={H.del} onClick={() => onDeleteConv(c.id)} title="Borrar conversación">🗑</button>
            </div>
          ))}
          <div style={H.note}>Se guardan solo en tu cuenta y puedes borrarlas cuando quieras.</div>
        </div>
      )}

      {/* ¿Continuar la conversación anterior? */}
      {resumeConv && !showHistory && (
        <div style={H.resume}>
          Tienes una conversación anterior ({formatConvDate(resumeConv.updatedAt)}). ¿Quieres continuarla o empezar una nueva?
          <div style={H.resumeBtns}>
            <button style={H.yes} onClick={() => onResume(resumeConv.id)}>Continuar</button>
            <button style={H.no} onClick={onDismissResume}>Empezar nueva</button>
          </div>
        </div>
      )}

      {/* Espacio para centrarse y relajarse */}
      {showRelax && (
        <div style={{ padding: '0 16px 12px' }}>
          <RelaxPanel onClose={() => setShowRelax(false)} />
        </div>
      )}

      {/* Panel de cámara */}
      {showCamera && (
        <div style={{ padding: '0 16px 12px' }}>
          <EmotionCamera onEmotionDetected={(data) => { onEmotionDetected(data); }} />
        </div>
      )}

      {/* Panel de voz */}
      {showVoice && (
        <div style={{ padding: '0 16px 12px' }}>
          <EmotionVoice onEmotionDetected={(data) => { onVoiceEmotionDetected(data); }} />
          {detectedVoiceEmotion?.emotion && (
            <div style={{ marginTop: 10, padding: '10px 14px', borderRadius: 10, background: 'var(--purple-xlt)', borderLeft: '4px solid #0288D1', fontSize: 13, color: 'var(--text-2)', lineHeight: 1.5 }}>
              <strong>Amaris escucha:</strong> {EMOTION_MESSAGES_VOICE[detectedVoiceEmotion.emotion]}
            </div>
          )}
        </div>
      )}

      <div className="chat-messages-wrap">
        {messages.map((msg, i) => {
          const key = `${chatKey}-${i}`;
          const isLast = i === messages.length - 1;
          return (
            <React.Fragment key={key}>
              <div className={`msg-row ${msg.sender}`}>
                {msg.sender === 'bot' && <span className="msg-av amaris-msg-av"><AmarisLogo size={15} /></span>}
                <div className="bubble">
                  {msg.sender === 'bot'
                    ? <BotText text={msg.text} animKey={key} animate={msg.animate} onTick={scrollBottom} />
                    : msg.text}
                </div>
              </div>
              {msg.crisis && <CrisisActions onNeedLogin={onNeedLogin} />}
              {msg.chips && isLast && !isLoading && (
                <div style={H.chips}>
                  {QUICK_REPLIES.map((q) => (
                    <button key={q.label} style={H.chip(q.urgent)}
                      onClick={() => (q.relax ? setShowRelax(true) : onQuickReply(q))}>{q.label}</button>
                  ))}
                </div>
              )}
              {msg.followups && !msg.streaming && isLast && !isLoading && (
                <div style={H.chips} aria-label="Opciones para continuar">
                  {(msg.options && msg.options.length ? msg.options : DEFAULT_FOLLOWUPS).map((o) => (
                    <button key={o} style={H.chip(false)} onClick={() => onQuickReply({ label: o, text: o })}>{o}</button>
                  ))}
                </div>
              )}
            </React.Fragment>
          );
        })}
        {isLoading && !(messages.length && messages[messages.length - 1].streaming) && (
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
