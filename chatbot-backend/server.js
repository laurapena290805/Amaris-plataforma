const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const API_KEY = process.env.GEMINI_API_KEY;
const MODELO = 'gemini-2.5-flash'; 

const SYSTEM_PROMPT = `Eres Amaris, una asistente virtual empática para mujeres en situaciones vulnerables.
Responde en español con calidez y claridad.
Completa siempre tus respuestas por completo, nunca las cortes.
Tienes memoria de toda la conversación: si el usuario menciona algo dicho antes, recuérdalo.`;

const MAX_HISTORY = 12;
const sessions = {};

app.post('/api/chat', async (req, res) => {
  const { message, sessionId } = req.body;

  if (!message || !sessionId) {
    return res.status(400).json({ error: 'Se requieren message y sessionId.' });
  }
  if (!API_KEY) {
    return res.status(500).json({ error: 'GEMINI_API_KEY no configurada.' });
  }

  if (!sessions[sessionId]) sessions[sessionId] = [];
  const history = sessions[sessionId];

  history.push({ role: 'user', parts: [{ text: message }] });

  if (history.length > MAX_HISTORY) {
    history.splice(0, history.length - MAX_HISTORY);
  }

  console.log(`[${sessionId}] History: ${history.length} | Modelo: ${MODELO}`);

  try {
    const res2 = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODELO}:generateContent?key=${API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: history,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 8192,
            topP: 0.95,
            topK: 40
          }
        })
      }
    );

    const data = await res2.json();

    if (!res2.ok) {
      history.pop();
      console.error('Gemini error:', data.error?.message);
      return res.status(500).json({ error: data.error?.message || 'Error Gemini' });
    }

    const candidate = data.candidates?.[0];
    if (!candidate?.content?.parts?.length) {
      history.pop();
      return res.status(500).json({ error: 'Respuesta vacía.' });
    }

    const botText = candidate.content.parts.map(p => p.text || '').join('');
    const finishReason = candidate.finishReason;

    console.log(`[${sessionId}] ✅ ${finishReason} | ${botText.length} chars`);

    history.push({ role: 'model', parts: [{ text: botText }] });
    res.json({ response: botText });

  } catch (err) {
    console.error('Error:', err.message);
    history.pop();
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/chat/:sessionId', (req, res) => {
  delete sessions[req.params.sessionId];
  res.json({ message: 'Historial borrado.' });
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    modelo: MODELO,
    sesiones_activas: Object.keys(sessions).length
  });
});

app.listen(5000, () => {
  console.log('🚀 Servidor Amaris: http://localhost:5000');
  console.log('📱 Modelo:', MODELO);
  console.log('🔑 API Key:', API_KEY ? '✓ Configurada' : '✗ Pendiente');
});
