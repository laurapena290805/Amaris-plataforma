import React, { useRef, useState, useEffect, useCallback } from 'react';
import { authFetch } from '../../services/authService';
import { FACE_URL } from '../../config';

const newSessionId = () =>
  (typeof window !== 'undefined' && window.crypto && window.crypto.randomUUID)
    ? window.crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

const CAPTURE_INTERVAL_MS = 1000;
const AUTO_STOP_MS = 10000; 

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
  error: {
    color: '#8a8698',
    fontSize: 11,
    textAlign: 'center',
    opacity: 0.85,
  },
  status: {
    color: '#8ef0a7',
    fontSize: 12,
  },
  companion: {
    position: 'absolute',
    bottom: 14,
    left: '50%',
    transform: 'translateX(-50%)',
    background: 'rgba(26,26,46,0.72)',
    color: '#e2d9f3',
    borderRadius: 999,
    padding: '8px 16px',
    fontSize: 13,
    fontWeight: 600,
    whiteSpace: 'nowrap',
    backdropFilter: 'blur(5px)',
  },
  signalPrompt: {
    position: 'fixed',
    left: 16,
    bottom: 20,
    zIndex: 800,
    maxWidth: 270,
    background: 'rgba(26,26,46,0.96)',
    color: '#e2d9f3',
    border: '1px solid #3a3a5c',
    borderRadius: 12,
    padding: '10px 12px',
    fontSize: 12.5,
    lineHeight: 1.4,
    boxShadow: '0 4px 14px rgba(0,0,0,0.3)',
  },
  signalActions: {
    display: 'flex',
    gap: 8,
    marginTop: 8,
  },
  signalYes: {
    padding: '6px 12px',
    borderRadius: 999,
    border: 'none',
    background: '#6b4fa8',
    color: '#fff',
    fontWeight: 600,
    fontSize: 12,
    cursor: 'pointer',
  },
  signalNo: {
    padding: '6px 12px',
    borderRadius: 999,
    border: '1px solid #3a3a5c',
    background: 'transparent',
    color: '#a9a4bd',
    fontSize: 12,
    cursor: 'pointer',
  },
};

const EmotionCamera = ({ onEmotionDetected, onSignalDetected }) => {
  const videoRef    = useRef(null);
  const canvasRef   = useRef(null);
  const intervalRef = useRef(null);
  const autoStopRef = useRef(null);
  const stopCameraRef = useRef(() => {});
  const streamRef   = useRef(null);
  const signalTimerRef = useRef(null);
  const sessionIdRef = useRef('');

  const [active,  setActive]  = useState(false);
  const [loading, setLoading] = useState(false);
  const [error,   setErrorRaw] = useState('');
  const errorTimerRef = useRef(null);

  const setError = useCallback((msg) => {
    setErrorRaw(msg);
    clearTimeout(errorTimerRef.current);
    if (msg) {
      errorTimerRef.current = setTimeout(() => setErrorRaw(''), 5000);
    }
  }, []);
  const [apiOk,   setApiOk]   = useState(false);
  const [signalAlert, setSignalAlert] = useState(false);

  const [signalNote, setSignalNote] = useState('');

  const hideSignal = useCallback(() => {
    clearTimeout(signalTimerRef.current);
    setSignalAlert(false);
    setSignalNote('');
  }, []);

  const confirmSignal = useCallback(async () => {
    setSignalNote('Enviando…');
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
      setSignalNote(
        data.alert_sent
          ? '✓ Aviso enviado a tus contactos.'
          : (data.reason || 'Ningún contacto ha activado Telegram todavía.')
      );
    } catch (e) {
      setSignalNote(
        String(e.message).includes('sesión')
          ? 'Inicia sesión para poder enviar el aviso.'
          : 'No se pudo enviar. Intenta de nuevo.'
      );
    }
    clearTimeout(signalTimerRef.current);
    signalTimerRef.current = setTimeout(hideSignal, 5000);
  }, [hideSignal]);

  const checkApi = useCallback(async () => {
    try {
      const res = await fetch(`${FACE_URL}/health`);
      if (!res.ok) throw new Error();
      setApiOk(true);
      setError('');
    } catch {
      setApiOk(false);
      setError('Sin conexión con el servidor por ahora.');
    }
  }, []);

  const captureAndPredict = useCallback(async () => {
    const video  = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState < 2) return;

    canvas.width  = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    const image = canvas.toDataURL('image/jpeg', 0.7);

    try {
      const res = await fetch(`${FACE_URL}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image, session: sessionIdRef.current }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data?.emotion && onEmotionDetected) onEmotionDetected(data);

      if (data?.signal_detected) {
        setSignalNote('');
        setSignalAlert(true);
        clearTimeout(signalTimerRef.current);
        signalTimerRef.current = setTimeout(hideSignal, 20000);
        if (onSignalDetected) onSignalDetected(data);
      }
    } catch (e) {
      setError('Conexión inestable, reintentando…');
    }
  }, [onEmotionDetected, onSignalDetected, hideSignal, setError]);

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
      sessionIdRef.current = newSessionId();
      setActive(true);
      await checkApi();
      intervalRef.current = setInterval(captureAndPredict, CAPTURE_INTERVAL_MS);
      clearTimeout(autoStopRef.current);
      autoStopRef.current = setTimeout(() => stopCameraRef.current(), AUTO_STOP_MS);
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

  const stopCamera = () => {
    clearTimeout(autoStopRef.current);
    clearInterval(intervalRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setActive(false);
    hideSignal();
  };

  stopCameraRef.current = stopCamera;
  useEffect(() => () => stopCamera(), []);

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

        {active && (
          <div style={S.companion}>💜 Amaris siempre te acompaña</div>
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

      {signalAlert && (
        <div style={S.signalPrompt} role="status">
          {signalNote ? (
            <div>{signalNote}</div>
          ) : (
            <>
              <div>Detecté un gesto de ayuda. ¿Quieres avisar a tu contacto de emergencia?</div>
              <div style={S.signalActions}>
                <button style={S.signalYes} onClick={confirmSignal}>Sí, avisar</button>
                <button style={S.signalNo} onClick={hideSignal}>No, estoy bien</button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default EmotionCamera;