// EmotionCamera.jsx
import React, { useRef, useState, useEffect, useCallback } from 'react';
import { authFetch, API_URL as AUTH_API_URL } from './authService';

const API_URL = 'http://192.168.56.1:8000';  // ← añade :8000

const CAPTURE_INTERVAL_MS = 1000;

const EMOTION_CONFIG = {
  angry: {
    label: 'Enojo',
    emoji: '😠',
    color: '#D32F2F',
    bg: '#FFEBEE',
  },
  fear: {
    label: 'Miedo',
    emoji: '😨',
    color: '#7B1FA2',
    bg: '#F3E5F5',
  },
  happy: {
    label: 'Alegría',
    emoji: '😄',
    color: '#388E3C',
    bg: '#E8F5E9',
  },
  sad: {
    label: 'Tristeza',
    emoji: '😢',
    color: '#F57C00',
    bg: '#FFF3E0',
  },
  surprise: {
    label: 'Sorpresa',
    emoji: '😲',
    color: '#0288D1',
    bg: '#E1F5FE',
  },
};

const S = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    background: '#1a1a2e',
    borderRadius: 16,
    width: '100%',
    maxWidth: 520,
    margin: '0 auto',
    overflow: 'visible',
  },
  title: {
    color: '#e2d9f3',
    fontSize: 16,
    fontWeight: 600,
    margin: 0,
  },
  videoWrapper: {
    position: 'relative',
    width: '100%',
    height: 340,
    borderRadius: 12,
    overflow: 'hidden',
    background: '#0d0d1a',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  video: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transform: 'scaleX(-1)',
  },
  overlay: {
    position: 'absolute',
    inset: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'rgba(0,0,0,0.75)',
    color: '#fff',
    fontSize: 15,
    textAlign: 'center',
    padding: 20,
  },
  controls: {
    display: 'flex',
    gap: 12,
    marginTop: 6,
  },
  btnPrimary: {
    padding: '10px 22px',
    borderRadius: 999,
    border: 'none',
    background: '#6b4fa8',
    color: '#fff',
    cursor: 'pointer',
    fontWeight: 600,
  },
  btnSecondary: {
    padding: '10px 22px',
    borderRadius: 999,
    border: 'none',
    background: '#2d2d4e',
    color: '#fff',
    cursor: 'pointer',
    fontWeight: 600,
  },
  badge: (emo) => ({
    position: 'absolute',
    bottom: 14,
    left: '50%',
    transform: 'translateX(-50%)',
    background: EMOTION_CONFIG[emo]?.bg || '#fff',
    color: EMOTION_CONFIG[emo]?.color || '#000',
    border: `2px solid ${EMOTION_CONFIG[emo]?.color || '#000'}`,
    borderRadius: 999,
    padding: '8px 18px',
    fontWeight: 700,
    fontSize: 14,
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    backdropFilter: 'blur(5px)',
  }),
  error: {
    color: '#ffb4b4',
    fontSize: 12,
    textAlign: 'center',
  },
  status: {
    color: '#8ef0a7',
    fontSize: 12,
  },
  probs: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    marginTop: 10,
  },
  probRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  probLabel: {
    width: 80,
    color: '#d7cfff',
    fontSize: 12,
  },
  probTrack: {
    flex: 1,
    height: 8,
    borderRadius: 999,
    background: '#2b2b45',
    overflow: 'hidden',
  },
  probFill: (color, value) => ({
    width: `${value * 100}%`,
    height: '100%',
    background: color,
    transition: 'width .3s ease',
  }),
  probPct: {
    width: 45,
    color: '#bbb',
    fontSize: 11,
    textAlign: 'right',
  },
  emergencyOverlay: {
    position: 'fixed',
    inset: 0,
    zIndex: 9999,
    background: 'rgba(211,47,47,0.94)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
    color: '#fff',
    textAlign: 'center',
    padding: 24,
    animation: 'pulseBg 1.1s infinite',
  },
  emergencyIcon: {
    fontSize: 64,
    animation: 'pulseIcon 0.9s infinite',
  },
  emergencyTitle: {
    fontSize: 26,
    fontWeight: 800,
    margin: 0,
    letterSpacing: 0.5,
  },
  emergencySubtitle: {
    fontSize: 15,
    maxWidth: 420,
    opacity: 0.95,
  },
  emergencyBtn: {
    marginTop: 10,
    padding: '12px 28px',
    borderRadius: 999,
    border: '2px solid #fff',
    background: '#fff',
    color: '#D32F2F',
    fontWeight: 700,
    cursor: 'pointer',
    fontSize: 15,
  },
  emergencyDismiss: {
    marginTop: 4,
    background: 'transparent',
    border: 'none',
    color: '#ffe5e5',
    textDecoration: 'underline',
    cursor: 'pointer',
    fontSize: 13,
  },
};

// ─────────────────────────────────────────────────────────────
// COMPONENTE
// ─────────────────────────────────────────────────────────────
const EmotionCamera = ({ onEmotionDetected, onSignalDetected }) => {
  const videoRef    = useRef(null);
  const canvasRef   = useRef(null);
  const intervalRef = useRef(null);
  const streamRef   = useRef(null);
  const audioCtxRef = useRef(null);

  const [active,  setActive]  = useState(false);
  const [loading, setLoading] = useState(false);
  const [result,  setResult]  = useState(null);
  const [error,   setError]   = useState('');
  const [apiOk,   setApiOk]   = useState(false);
  const [signalAlert, setSignalAlert] = useState(false);

  // ── Sonido de alerta (beep sintetizado, sin archivos externos) ──
  const playAlertSound = useCallback(() => {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!audioCtxRef.current) audioCtxRef.current = new Ctx();
      const ctx = audioCtxRef.current;
      [0, 0.35, 0.7].forEach((delay) => {
        const osc  = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.value = 880;
        gain.gain.value = 0.15;
        osc.connect(gain).connect(ctx.destination);
        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + 0.25);
      });
    } catch (e) {
      
    }
  }, []);

  // ── Verificar que el servidor está levantado ──────────────
  const checkApi = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/health`);
      if (!res.ok) throw new Error();
      setApiOk(true);
      setError('');
    } catch {
      setApiOk(false);
      setError('No se pudo conectar con el servidor local. ¿Está corriendo?');
    }
  }, []);

  // ── Captura un frame y lo manda al servidor ───────────────
  const captureAndPredict = useCallback(async () => {
    const video  = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState < 2) return;

    canvas.width  = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    const image = canvas.toDataURL('image/jpeg', 0.7);

    // Ubicación opcional
    let lat = null, lng = null;
    try {
      const pos = await new Promise((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 2000 })
      );
      lat = pos.coords.latitude;
      lng = pos.coords.longitude;
    } catch {
    
    }

    const payload = JSON.stringify({ image, lat, lng });

    try {
      let res;
      try {
        res = await authFetch('/predict', { method: 'POST', body: payload });
      } catch {
        res = await fetch(`${AUTH_API_URL}/predict`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
        });
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setResult(data);
      if (data?.emotion && onEmotionDetected) onEmotionDetected(data);

      if (data?.signal_detected) {
        setSignalAlert(true);
        playAlertSound();
        if (onSignalDetected) onSignalDetected(data);
      }
    } catch (e) {
      setError(`⚠ Error de red: ${e.message}`);
    }
  }, [onEmotionDetected, onSignalDetected, playAlertSound]);

  // ── Iniciar cámara ────────────────────────────────────────
  const startCamera = async () => {
    setLoading(true);
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await new Promise((r) => { videoRef.current.onloadedmetadata = r; });
        await videoRef.current.play();
      }
      setActive(true);
      await checkApi();
      intervalRef.current = setInterval(captureAndPredict, CAPTURE_INTERVAL_MS);
    } catch (e) {
      setError(
        e.name === 'NotAllowedError'
          ? 'Debes permitir acceso a la cámara.'
          : `No se pudo iniciar: ${e.message}`
      );
    } finally {
      setLoading(false);
    }
  };

  // ── Detener ───────────────────────────────────────────────
  const stopCamera = () => {
    clearInterval(intervalRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setActive(false);
    setResult(null);
    setSignalAlert(false);
  };

  useEffect(() => () => stopCamera(), []);

  const emoKey = result?.emotion;
  const emoCfg = emoKey ? EMOTION_CONFIG[emoKey] : null;

  return (
    <div style={S.container}>
      <p style={S.title}>🎭 Reconocimiento de Emociones</p>

      <div style={S.videoWrapper}>
        <video ref={videoRef} style={S.video} autoPlay muted playsInline />
        <canvas ref={canvasRef} style={{ display: 'none' }} />

        {!active && (
          <div style={S.overlay}>
            {loading ? '⏳ Iniciando...' : '📷 Presiona "Iniciar cámara"'}
          </div>
        )}

        {active && emoKey && (
          <div style={S.badge(emoKey)}>
            {emoCfg.emoji} {emoCfg.label}
            {result?.confidence && (
              <span>{Math.round(result.confidence * 100)}%</span>
            )}
          </div>
        )}
      </div>

      <div style={S.controls}>
        {!active ? (
          <button style={S.btnPrimary} onClick={startCamera} disabled={loading}>
            {loading ? 'Iniciando...' : '▶ Iniciar cámara'}
          </button>
        ) : (
          <>
            <button style={S.btnSecondary} onClick={stopCamera}>⏹ Detener</button>
            <button style={S.btnSecondary} onClick={checkApi}>🔄 Verificar API</button>
          </>
        )}
      </div>

      {apiOk  && <div style={S.status}>✅ Servidor conectado</div>}
      {error  && <div style={S.error}>{error}</div>}

      {active && result?.all_probs && (
        <div style={S.probs}>
          {Object.entries(result.all_probs).map(([emo, prob]) => {
            const cfg = EMOTION_CONFIG[emo];
            return (
              <div key={emo} style={S.probRow}>
                <div style={S.probLabel}>{cfg?.emoji} {cfg?.label}</div>
                <div style={S.probTrack}>
                  <div style={S.probFill(cfg?.color || '#999', prob)} />
                </div>
                <div style={S.probPct}>{Math.round(prob * 100)}%</div>
              </div>
            );
          })}
        </div>
      )}

      {signalAlert && (
        <div style={S.emergencyOverlay} role="alert">
          <div style={S.emergencyIcon}>🆘</div>
          <h2 style={S.emergencyTitle}>SEÑAL DE AYUDA DETECTADA</h2>
          <p style={S.emergencySubtitle}>
            Se identificó el gesto de auxilio (mano abierta con el pulgar
            doblado, seguida de un puño cerrado sobre el pulgar).
            Si necesitas ayuda, contacta a una línea de emergencia o a
            alguien de confianza ahora mismo.
          </p>

          {result?.alert?.alert_sent && (
            <p style={{ fontSize: 13, color: '#dfffe0' }}>
              ✅ Se notificó a tus contactos de emergencia.
            </p>
          )}
          {result?.alert && !result.alert.alert_sent && (
            <p style={{ fontSize: 13, color: '#ffe9b0' }}>
              ⚠ {result.alert.reason || 'No se pudo notificar automáticamente.'}
            </p>
          )}

          <button
            style={S.emergencyBtn}
            onClick={async () => {
              try {
                const pos = await new Promise((resolve) =>
                  navigator.geolocation.getCurrentPosition(
                    (p) => resolve(p.coords), () => resolve({})
                  )
                );
                const res = await authFetch('/alert/trigger', {
                  method: 'POST',
                  body: JSON.stringify({ image: '', lat: pos.latitude, lng: pos.longitude }),
                });
                const data = await res.json();
                setResult((prev) => ({ ...prev, alert: data }));
              } catch (e) {
                setError('No se pudo enviar la alerta: inicia sesión y registra un contacto.');
              }
            }}
          >
            📞 Necesito ayuda ahora
          </button>
          <button
            style={S.emergencyDismiss}
            onClick={() => setSignalAlert(false)}
          >
            No fue una alerta, descartar
          </button>
        </div>
      )}

      <style>{`
        @keyframes pulseBg {
          0%, 100% { background: rgba(211,47,47,0.94); }
          50% { background: rgba(150,20,20,0.97); }
        }
        @keyframes pulseIcon {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.15); }
        }
      `}</style>
    </div>
  );
};

export default EmotionCamera;