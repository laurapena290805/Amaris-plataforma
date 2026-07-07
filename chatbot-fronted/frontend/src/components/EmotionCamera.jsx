// EmotionCamera.jsx
import React, { useRef, useState, useEffect, useCallback } from 'react';

// ─────────────────────────────────────────────────────────────
// CONFIGURACIÓN
// ─────────────────────────────────────────────────────────────
// Cambia esto por la IP de tu PC en la red local.
// En Windows: ipconfig  → IPv4
// En Mac/Linux: ifconfig → inet
// Ejemplo: 'http://192.168.1.105:8000'

const API_URL = 'http://192.168.56.1:8000';  // ← añade :8000

const CAPTURE_INTERVAL_MS = 1000;

// ─────────────────────────────────────────────────────────────
// CONFIG EMOCIONES  (igual que antes)
// ─────────────────────────────────────────────────────────────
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

// ─────────────────────────────────────────────────────────────
// ESTILOS  (idénticos al original)
// ─────────────────────────────────────────────────────────────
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
};

// ─────────────────────────────────────────────────────────────
// COMPONENTE
// ─────────────────────────────────────────────────────────────
const EmotionCamera = ({ onEmotionDetected }) => {
  const videoRef    = useRef(null);
  const canvasRef   = useRef(null);
  const intervalRef = useRef(null);
  const streamRef   = useRef(null);

  const [active,  setActive]  = useState(false);
  const [loading, setLoading] = useState(false);
  const [result,  setResult]  = useState(null);
  const [error,   setError]   = useState('');
  const [apiOk,   setApiOk]   = useState(false);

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

    try {
      const res = await fetch(`${API_URL}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setResult(data);
      if (data?.emotion && onEmotionDetected) onEmotionDetected(data);
    } catch (e) {
      setError(`⚠ Error de red: ${e.message}`);
    }
  }, [onEmotionDetected]);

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
    </div>
  );
};

export default EmotionCamera;
