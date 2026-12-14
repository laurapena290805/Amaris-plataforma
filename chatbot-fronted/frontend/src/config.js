const host =
  (typeof window !== 'undefined' && window.location && window.location.hostname) || 'localhost';

const pick = (value, port) => {
  const v = (value || '').trim().replace(/\/+$/, '');   // sin "/" final
  return v || `http://${host}:${port}`;
};

const env = process.env;

export const API_URL   = pick(env.REACT_APP_API_URL,   8000);
export const VOICE_URL = pick(env.REACT_APP_VOICE_URL, 8001);
export const FACE_URL  = pick(env.REACT_APP_FACE_URL,  8002);
export const NEWS_URL  = pick(env.REACT_APP_NEWS_URL,  8003);
export const CHAT_URL  = pick(env.REACT_APP_CHAT_URL,  5000);
