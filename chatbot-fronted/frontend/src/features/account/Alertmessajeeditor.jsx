import React, { useState, useEffect, useCallback } from 'react';
import { authFetch } from '../../services/authService';

const MAX_LEN = 300;
const DEFAULT_PLACEHOLDER =
  'Ej: "Estoy en peligro y necesito ayuda urgente. Por favor comunícate conmigo o ven a mi ubicación."';

const S = {
  container: {
    maxWidth: 480, margin: '0 auto 12px', padding: 20,
    background: '#ffffff', border: '1px solid var(--border)', boxShadow: 'var(--shadow)', borderRadius: 16, color: 'var(--text-1)',
  },
  title: { fontSize: 16, fontWeight: 700, marginBottom: 6 },
  hint: { fontSize: 12, color: 'var(--text-2)', marginBottom: 10, lineHeight: 1.4 },
  textarea: {
    width: '100%', minHeight: 90, padding: 12, borderRadius: 10,
    border: '1px solid #3a3a5c', background: 'var(--surface-3)', color: 'var(--text-1)',
    fontSize: 14, resize: 'vertical', boxSizing: 'border-box', fontFamily: 'inherit',
  },
  footer: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8,
  },
  counter: (over) => ({ fontSize: 12, color: over ? '#c0314f' : 'var(--text-3)' }),
  btn: {
    padding: '9px 20px', borderRadius: 999, border: 'none',
    background: 'var(--purple)', color: '#fff', fontWeight: 700, cursor: 'pointer', fontSize: 13,
  },
  saved: { color: '#17784b', fontSize: 12, marginTop: 6 },
  error: { color: 'var(--text-3)', fontSize: 11, marginTop: 6, opacity: 0.85 },
};

export default function AlertMessageEditor() {
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const res = await authFetch('/profile');
      if (!res.ok) throw new Error();
      const data = await res.json();
      setMessage(data.alertMessage || '');
    } catch {
      setError('No se pudo cargar tu mensaje guardado.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleSave = async () => {
    setSaving(true);
    setError('');
    setSaved(false);
    try {
      const res = await authFetch('/profile/alert-message', {
        method: 'PUT',
        body: JSON.stringify({ message }),
      });
      if (!res.ok) throw new Error();
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      setError('No se pudo guardar el mensaje. Intenta de nuevo.');
    } finally {
      setSaving(false);
    }
  };

  const over = message.length > MAX_LEN;

  return (
    <div style={S.container}>
      <div style={S.title}>✏️ Tu mensaje de auxilio</div>
      <div style={S.hint}>
        Este texto es el que recibirán tus contactos de emergencia por SMS/WhatsApp
        cuando se detecte la señal de auxilio. Si lo dejas vacío, se usará un mensaje
        genérico predeterminado.
      </div>

      {loading ? (
        <div style={{ fontSize: 13, color: 'var(--text-3)' }}>Cargando...</div>
      ) : (
        <>
          <textarea
            style={S.textarea}
            placeholder={DEFAULT_PLACEHOLDER}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <div style={S.footer}>
            <span style={S.counter(over)}>{message.length}/{MAX_LEN}</span>
            <button
              style={{ ...S.btn, opacity: over || saving ? 0.6 : 1 }}
              onClick={handleSave}
              disabled={over || saving}
            >
              {saving ? 'Guardando...' : 'Guardar mensaje'}
            </button>
          </div>
          {saved && <div style={S.saved}>✅ Mensaje guardado.</div>}
          {error && <div style={S.error}>{error}</div>}
        </>
      )}
    </div>
  );
}