import React, { useRef, useState, useEffect, useCallback } from 'react';
import { authFetch } from '../../services/authService';

const HOLD_MS = 1000;
const CONFIRM_TIMEOUT_MS = 12000;

const S = {
  slot: { position: 'relative', display: 'inline-flex', flexShrink: 0 },
  btn: (pressing) => ({
    position: 'relative',
    overflow: 'hidden',
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    height: 44,
    padding: '0 20px',
    borderRadius: 999,
    border: 'none',
    background: '#C62828',
    color: '#fff',
    fontFamily: 'inherit',
    fontWeight: 800,
    fontSize: 17,
    letterSpacing: 0.5,
    cursor: 'pointer',
    boxShadow: pressing ? '0 1px 6px rgba(198,40,40,0.55)' : '0 3px 12px rgba(198,40,40,0.45)',
    transform: pressing ? 'scale(0.97)' : 'scale(1)',
    transition: 'transform .12s ease, box-shadow .12s ease',
    touchAction: 'none',
    animation: pressing ? 'none' : 'sosPulse 3.2s ease-in-out infinite',
  }),
  fill: (p) => ({
    position: 'absolute', left: 0, top: 0, bottom: 0, width: `${p * 100}%`,
    background: 'rgba(255,255,255,0.38)', pointerEvents: 'none',
  }),
  inner: { position: 'relative', display: 'inline-flex', alignItems: 'baseline', gap: 8 },
  sub: { fontSize: 12, fontWeight: 600, letterSpacing: 0.2 },
  pop: {
    position: 'absolute', top: 'calc(100% + 10px)', left: 0, zIndex: 300,
    display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-start',
  },
  card: {
    background: '#fff',
    color: 'var(--text-1, #2b1850)',
    border: '1px solid var(--border, #f2d9c9)',
    borderRadius: 14,
    padding: '12px 14px',
    width: 270,
    maxWidth: '86vw',
    fontSize: 14,
    lineHeight: 1.45,
    boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
  },
  actions: { display: 'flex', gap: 8, marginTop: 10 },
  yes: {
    flex: 1, padding: '10px 12px', borderRadius: 999, border: 'none',
    background: '#C62828', color: '#fff', fontWeight: 700, fontSize: 14, cursor: 'pointer',
  },
  no: {
    padding: '10px 14px', borderRadius: 999, border: '1px solid var(--border, #f2d9c9)',
    background: '#fff', color: 'var(--text-2, #5a4676)', fontSize: 14, cursor: 'pointer',
  },
  hint: {
    background: 'rgba(43,24,80,0.95)', color: '#fff', fontSize: 13,
    padding: '8px 12px', borderRadius: 10, width: 270, maxWidth: '86vw', lineHeight: 1.4,
  },
};

export default function SosButton({ onNeedLogin }) {
  const [progress, setProgress] = useState(0);   
  const [pressing, setPressing] = useState(false);
  const [sending, setSending] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState('');

  const rafRef = useRef(null);
  const startRef = useRef(0);
  const firedRef = useRef(false);
  const msgTimerRef = useRef(null);
  const confirmTimerRef = useRef(null);

  const showMessage = useCallback((text, ms = 4500) => {
    setMessage(text);
    clearTimeout(msgTimerRef.current);
    msgTimerRef.current = setTimeout(() => setMessage(''), ms);
  }, []);

  const closeConfirm = useCallback(() => {
    clearTimeout(confirmTimerRef.current);
    setConfirming(false);
  }, []);

  const openConfirm = useCallback(() => {
    setConfirming(true);
    clearTimeout(confirmTimerRef.current);
    confirmTimerRef.current = setTimeout(() => setConfirming(false), CONFIRM_TIMEOUT_MS);
  }, []);

  const fireAlert = useCallback(async () => {
    closeConfirm();
    setSending(true);
    try {
      let lat = null, lng = null;
      try {
        const pos = await new Promise((resolve, reject) =>
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 8000, maximumAge: 120000 })
        );
        lat = pos.coords.latitude;
        lng = pos.coords.longitude;
      } catch { /* sin ubicación, seguimos igual */ }

      const res = await authFetch('/alert/trigger', {
        method: 'POST',
        body: JSON.stringify({ image: '', lat, lng }),
      });
      if (!res.ok) throw new Error('http');
      const data = await res.json();

      if (data.alert_sent) {
        showMessage('✓ Aviso enviado a tus contactos.');
      } else {
        showMessage(data.reason || 'Ninguno de tus contactos ha activado Telegram todavía.', 6500);
      }
    } catch (e) {
      if (String(e.message).includes('sesión')) {
        showMessage('Inicia sesión para activar el aviso.');
        if (onNeedLogin) onNeedLogin();
      } else {
        showMessage('No se pudo enviar. Intenta de nuevo.');
      }
    } finally {
      setSending(false);
    }
  }, [onNeedLogin, showMessage, closeConfirm]);

  const tick = useCallback(() => {
    const p = Math.min((performance.now() - startRef.current) / HOLD_MS, 1);
    setProgress(p);
    if (p >= 1) {
      if (!firedRef.current) {
        firedRef.current = true;
        if (navigator.vibrate) navigator.vibrate(60);
        fireAlert();
      }
      setPressing(false);
      setProgress(0);
      return;
    }
    rafRef.current = requestAnimationFrame(tick);
  }, [fireAlert]);

  const startPress = (e) => {
    if (sending) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    closeConfirm();
    firedRef.current = false;
    startRef.current = performance.now();
    setPressing(true);
    rafRef.current = requestAnimationFrame(tick);
  };

  const endPress = () => {
    cancelAnimationFrame(rafRef.current);
    const wasHolding = pressing;
    setPressing(false);
    setProgress(0);
    if (wasHolding && !firedRef.current) openConfirm();
  };

  const cancelPress = () => {
    cancelAnimationFrame(rafRef.current);
    setPressing(false);
    setProgress(0);
  };

  const onClick = (e) => {
    if (e.detail === 0 && !sending) openConfirm();
  };

  const onKeyDownCard = (e) => {
    if (e.key === 'Escape') closeConfirm();
  };

  useEffect(() => () => {
    cancelAnimationFrame(rafRef.current);
    clearTimeout(msgTimerRef.current);
    clearTimeout(confirmTimerRef.current);
  }, []);

  return (
    <div style={S.slot} className="sos-slot">
      <style>{`
        @keyframes sosPulse {
          0%, 100% { box-shadow: 0 3px 12px rgba(198,40,40,0.45), 0 0 0 0 rgba(198,40,40,0.35); }
          50%      { box-shadow: 0 3px 12px rgba(198,40,40,0.45), 0 0 0 9px rgba(198,40,40,0); }
        }
        @media (prefers-reduced-motion: reduce) { .sos-btn { animation: none !important; } }
        @media (max-width: 520px) { .sos-btn .sos-sub { display: none; } .sos-btn { padding: 0 16px !important; } }
      `}</style>

      <button
        className="sos-btn"
        style={S.btn(pressing)}
        aria-label="Botón de emergencia SOS. Actívalo para avisar a tu contacto de emergencia."
        title="Toca para pedir ayuda (o mantén presionado 1 segundo para avisar de inmediato)"
        onPointerDown={startPress}
        onPointerUp={endPress}
        onPointerLeave={cancelPress}
        onPointerCancel={cancelPress}
        onClick={onClick}
        onContextMenu={(e) => e.preventDefault()}
        disabled={sending}
      >
        <span style={S.fill(progress)} data-testid="sos-fill" aria-hidden="true" />
        <span style={S.inner}>
          {sending ? '…' : <>SOS<span className="sos-sub" style={S.sub}>Pedir ayuda</span></>}
        </span>
      </button>

      <div style={S.pop}>
        <div aria-live="polite">
          {message && <div style={S.hint} role="status">{message}</div>}
        </div>
        {confirming && (
          <div style={S.card} role="dialog" aria-label="Confirmar aviso de emergencia" onKeyDown={onKeyDownCard}>
            ¿Avisar ahora a tu contacto de emergencia?
            <div style={S.actions}>
              <button style={S.yes} onClick={fireAlert} autoFocus>Sí, avisar</button>
              <button style={S.no} onClick={closeConfirm}>Cancelar</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}