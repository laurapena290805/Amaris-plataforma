import { CHAT_URL } from '../config';
import axios from 'axios';

const CHAT_BASE = CHAT_URL;

async function readChatStream(res, onText) {
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  const ct = (res.headers && res.headers.get && res.headers.get('content-type')) || '';
  const isSse = ct.includes('text/event-stream');
  let full = '';
  let buf = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    const chunk = decoder.decode(value, { stream: true });
    if (!isSse) { full += chunk; onText(full); continue; }
    buf += chunk;
    const lines = buf.split('\n');
    buf = lines.pop();
    for (const line of lines) {
      if (!line.startsWith('data:')) continue;
      let d = line.slice(5).replace(/\r$/, '');
      if (d.startsWith(' ')) d = d.slice(1);
      if (d === '[DONE]') continue;
      let piece = d;
      try {
        const o = JSON.parse(d);
        if (o && typeof o === 'object') piece = o.text ?? o.response ?? o.delta ?? '';
      } catch { /* texto plano */ }
      if (typeof piece === 'string') full += piece;
    }
    onText(full);
  }
  return full;
}

export async function requestChatReply({ payload, signal, supportRef, onText }) {
  if (supportRef.current !== false) {
    try {
      const res = await fetch(`${CHAT_BASE}/api/chat/stream`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload), signal,
      });
      if (res.ok && res.body && typeof res.body.getReader === 'function') {
        supportRef.current = true;
        return { raw: await readChatStream(res, onText), streamed: true };
      }
      if (![404, 405, 501].includes(res.status)) { 
        const err = new Error(`HTTP ${res.status}`); err.status = res.status; throw err;
      }
      supportRef.current = false;                    
    } catch (e) {
      if (e.name === 'AbortError' || e.status) throw e;
      if (supportRef.current === true) throw e;    
      supportRef.current = false;
    }
  }
  const r = await axios.post(`${CHAT_BASE}/api/chat`, payload, { signal });
  return { raw: String((r.data && r.data.response) ?? ''), streamed: false };
}

export async function askLex({ message, sessionId, signal }) {
  const r = await axios.post(`${CHAT_BASE}/api/lex`, { message, sessionId }, { signal });
  return String((r.data && r.data.response) ?? '').trim();
}

export const deleteChatSession = (sessionId) => axios.delete(`${CHAT_BASE}/api/chat/${sessionId}`);
