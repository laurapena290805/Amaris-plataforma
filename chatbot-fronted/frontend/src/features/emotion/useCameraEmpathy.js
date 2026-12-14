// useCameraEmpathy.js
// Seguimiento de la emoción que detecta la cámara. NO se muestra nada en pantalla (podría sugestionar a la
// usuaria): solo se acumula. Si una emoción se sostiene SUSTAIN_MS, se cierra la cámara y Amaris abre la
// conversación con un mensaje acorde, sin nombrar la emoción.
import { useEffect, useRef } from 'react';
import { COOLDOWN_MS, EMPATHY_OPENERS, SUSTAIN_GAP_MS, SUSTAIN_MS } from '../chat/chatContent';

export function useCameraEmpathy({ screenRef, showCamera, setShowCamera, setMessages, textareaRef }) {
  const lastEmotionRef = useRef(null);
  const empathyRef = useRef({ timer: null, counts: {}, lastFired: 0, lastSeen: 0 });

  useEffect(() => () => clearTimeout(empathyRef.current.timer), []);

  // Si se cierra la cámara a mano, se cancela la ventana de seguimiento.
  useEffect(() => {
    if (!showCamera) {
      const w = empathyRef.current;
      clearTimeout(w.timer);
      w.timer = null;
      w.counts = {};
    }
  }, [showCamera]);

  // Se llama cada vez que la cámara detecta una emoción. No se muestra nada en
  // pantalla: solo se acumula. Si la emoción se sostiene SUSTAIN_MS, se cierra
  // la cámara y se inicia la conversación. Usa solo refs y setters estables.
  const handleCameraEmotion = (data) => {
    if (!data?.emotion) return;
    const now = Date.now();
    const w = empathyRef.current;
    lastEmotionRef.current = data.emotion;

    if (w.timer) {
      if (now - w.lastSeen <= SUSTAIN_GAP_MS) {
        w.lastSeen = now;
        w.counts[data.emotion] = (w.counts[data.emotion] || 0) + 1;
        return;
      }
      // Se perdió el rostro por un rato: se reinicia la ventana.
      clearTimeout(w.timer);
      w.timer = null;
      w.counts = {};
    }
    if (now - w.lastFired < COOLDOWN_MS) return;

    w.lastSeen = now;
    w.counts = { [data.emotion]: 1 };
    w.timer = setTimeout(() => {
      const stillThere = Date.now() - w.lastSeen <= SUSTAIN_GAP_MS;
      const top = Object.entries(w.counts).sort((a, b) => b[1] - a[1])[0];
      w.timer = null;
      w.counts = {};
      if (!stillThere || !top) return;
      w.lastFired = Date.now();
      if (screenRef.current !== 'apoyo') return;   // ya salió del chat

      setShowCamera(false);                         // cierra la cámara
      const text = EMPATHY_OPENERS[top[0]];         // inicia la conversación
      if (text) setMessages(prev => [...prev, { text, sender: 'bot', chips: true, animate: true }]);
      setTimeout(() => textareaRef.current?.focus(), 150);
    }, SUSTAIN_MS);
  };

  return { lastEmotionRef, handleCameraEmotion };
}