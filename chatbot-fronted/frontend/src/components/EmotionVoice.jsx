// EmotionVoice.jsx
// Reconocimiento de emociones por voz en tiempo real
// Graba 3 segundos → manda al servidor → muestra emoción
// Misma arquitectura que EmotionCamera.jsx

import React, { useRef, useState, useEffect, useCallback } from 'react';

// ─────────────────────────────────────────────────────────────
// CONFIGURACIÓN
// ─────────────────────────────────────────────────────────────
// Cambia por la IP de tu PC (igual que EmotionCamera)
const API_URL      = 'http://192.168.56.1:8001';
const RECORD_MS    = 3000;   // duración de cada clip en ms
const INTERVAL_MS  = 3500;   // pausa entre clips

// ─────────────────────────────────────────────────────────────
// CONFIG EMOCIONES (mismas que EmotionCamera)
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
// ESTILOS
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
  },

  title: {
    color: '#e2d9f3',
    fontSize: 16,
    fontWeight: 600,
    margin: 0,
  },

  visualizer: {
    width: '100%',
    height: 120,
    borderRadius: 12,
    background: '#0d0d1a',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },

  canvas: {
    width: '100%',
    height: '100%',
  },

  overlayText: {
    position: 'absolute',
    color: '#555',
    fontSize: 13,
  },

  badge: (emo) => ({
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    background: EMOTION_CONFIG[emo]?.bg || '#fff',
    color: EMOTION_CONFIG[emo]?.color || '#000',
    border: `2px solid ${EMOTION_CONFIG[emo]?.color || '#000'}`,
    borderRadius: 999,
    padding: '10px 22px',
    fontWeight: 700,
    fontSize: 15,
  }),

  controls: {
    display: 'flex',
    gap: 12,
    marginTop: 4,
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

  recordingDot: {
    width: 10,
    height: 10,
    borderRadius: '50%',
    background: '#ef5350',
    display: 'inline-block',
    marginRight: 6,
    animation: 'blink 1s infinite',
  },

  status: {
    color: '#8ef0a7',
    fontSize: 12,
  },

  error: {
    color: '#ffb4b4',
    fontSize: 12,
    textAlign: 'center',
  },

  probs: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    marginTop: 4,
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
const EmotionVoice = ({ onEmotionDetected }) => {
  const canvasRef    = useRef(null);
  const streamRef    = useRef(null);
  const recorderRef  = useRef(null);
  const animRef      = useRef(null);
  const loopRef      = useRef(null);
  const analyserRef  = useRef(null);

  const [active,     setActive]     = useState(false);
  const [recording,  setRecording]  = useState(false);
  const [result,     setResult]     = useState(null);
  const [error,      setError]      = useState('');
  const [apiOk,      setApiOk]      = useState(false);

  // ── Verificar API ─────────────────────────────────────────
  const checkApi = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/health`);
      if (!res.ok) throw new Error();
      setApiOk(true);
      setError('');
    } catch {
      setApiOk(false);
      setError('No se pudo conectar con el servidor de voz. ¿Está corriendo en puerto 8001?');
    }
  }, []);

  // ── Visualizador de onda ──────────────────────────────────
  const drawWave = useCallback(() => {
    const canvas   = canvasRef.current;
    const analyser = analyserRef.current;
    if (!canvas || !analyser) return;

    const ctx    = canvas.getContext('2d');
    const data   = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteTimeDomainData(data);

    ctx.fillStyle = '#0d0d1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.lineWidth   = 2;
    ctx.strokeStyle = '#6b4fa8';
    ctx.beginPath();

    const sliceW = canvas.width / data.length;
    let x = 0;
    for (let i = 0; i < data.length; i++) {
      const v = data[i] / 128.0;
      const y = (v * canvas.height) / 2;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      x += sliceW;
    }
    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.stroke();

    animRef.current = requestAnimationFrame(drawWave);
  }, []);

  // ── Grabar un clip y predecir ─────────────────────────────
  const recordAndPredict = useCallback(() => {
    const stream = streamRef.current;
    if (!stream) return;

    const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
    recorderRef.current = recorder;
    const chunks = [];

    recorder.ondataavailable = (e) => chunks.push(e.data);

    recorder.onstop = async () => {
      setRecording(false);
      const blob   = new Blob(chunks, { type: 'audio/webm' });
      const buffer = await blob.arrayBuffer();
      const b64    = btoa(
        new Uint8Array(buffer).reduce((d, b) => d + String.fromCharCode(b), '')
      );

      try {
        const res = await fetch(`${API_URL}/predict`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ audio: b64 }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (data?.emotion) {
          setResult(data);
          if (onEmotionDetected) onEmotionDetected(data);
        }
      } catch (e) {
        setError(`⚠ Error de red: ${e.message}`);
      }
    };

    setRecording(true);
    recorder.start();
    setTimeout(() => {
      if (recorder.state === 'recording') recorder.stop();
    }, RECORD_MS);
  }, [onEmotionDetected]);

  // ── Loop continuo ─────────────────────────────────────────
  const startLoop = useCallback(() => {
    recordAndPredict();
    loopRef.current = setInterval(recordAndPredict, INTERVAL_MS);
  }, [recordAndPredict]);

  // ── Iniciar ───────────────────────────────────────────────
  const startListening = async () => {
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // Configurar analyser para visualización
      const ctx      = new AudioContext();
      const source   = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);
      analyserRef.current = analyser;

      setActive(true);
      await checkApi();
      drawWave();
      startLoop();
    } catch (e) {
      setError(
        e.name === 'NotAllowedError'
          ? 'Debes permitir acceso al micrófono.'
          : `Error: ${e.message}`
      );
    }
  };

  // ── Detener ───────────────────────────────────────────────
  const stopListening = () => {
    clearInterval(loopRef.current);
    cancelAnimationFrame(animRef.current);
    recorderRef.current?.stop();
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setActive(false);
    setRecording(false);
    setResult(null);
  };

  useEffect(() => () => stopListening(), []);

  const emoKey = result?.emotion;
  const emoCfg = emoKey ? EMOTION_CONFIG[emoKey] : null;

  return (
    <div style={S.container}>
      <p style={S.title}>🎙 Reconocimiento de Emociones por Voz</p>

      {/* Visualizador */}
      <div style={S.visualizer}>
        <canvas
          ref={canvasRef}
          style={S.canvas}
          width={500}
          height={120}
        />
        {!active && (
          <span style={S.overlayText}>🎙 Presiona "Iniciar micrófono"</span>
        )}
      </div>

      {/* Badge de emoción */}
      {emoKey && (
        <div style={S.badge(emoKey)}>
          {emoCfg.emoji} {emoCfg.label}
          {result?.confidence && (
            <span style={{ opacity: 0.8, fontSize: 12 }}>
              {Math.round(result.confidence * 100)}%
            </span>
          )}
        </div>
      )}

      {/* Controles */}
      <div style={S.controls}>
        {!active ? (
          <button style={S.btnPrimary} onClick={startListening}>
            ▶ Iniciar micrófono
          </button>
        ) : (
          <>
            <button style={S.btnSecondary} onClick={stopListening}>
              ⏹ Detener
            </button>
            {recording && (
              <span style={{ color: '#ef5350', fontSize: 13, alignSelf: 'center' }}>
                <span style={S.recordingDot} />
                Grabando...
              </span>
            )}
          </>
        )}
      </div>

      {apiOk && <div style={S.status}>✅ Servidor de voz conectado</div>}
      {error  && <div style={S.error}>{error}</div>}

      {/* Barras de probabilidad */}
      {active && result?.all_probs && (
        <div style={S.probs}>
          {Object.entries(result.all_probs)
            .sort((a, b) => b[1] - a[1])
            .map(([emo, prob]) => {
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

      <style>{`
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
      `}</style>
    </div>
  );
};

export default EmotionVoice;