// EmergencyContacts.jsx
// Gestión del/los contacto(s) de emergencia — vinculados vía Telegram.
import React, { useState, useEffect, useCallback } from 'react';
import { authFetch } from './authService';

const S = {
  container: {
    maxWidth: 480, margin: '20px auto', padding: 20,
    background: '#1a1a2e', borderRadius: 16, color: '#e2d9f3',
  },
  title: { fontSize: 18, fontWeight: 700, marginBottom: 14 },
  row: { display: 'flex', gap: 8, marginBottom: 8 },
  input: {
    flex: 1, padding: '9px 10px', borderRadius: 8,
    border: '1px solid #3a3a5c', background: '#0d0d1a', color: '#fff', fontSize: 13,
  },
  btnAdd: {
    padding: '10px 16px', borderRadius: 999, border: 'none',
    background: '#6b4fa8', color: '#fff', fontWeight: 700, cursor: 'pointer',
  },
  card: {
    background: '#0d0d1a', borderRadius: 10, padding: '12px 14px', marginBottom: 8,
  },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  cardInfo: { fontSize: 13 },
  cardName: { fontWeight: 700 },
  cardMeta: { color: '#a68fd6', fontSize: 12 },
  btnDelete: {
    background: 'transparent', border: 'none', color: '#ffb4b4',
    cursor: 'pointer', fontSize: 13,
  },
  statusLinked: {
    marginTop: 8, fontSize: 12, color: '#8ef0a7', display: 'flex',
    alignItems: 'center', gap: 6,
  },
  statusPending: {
    marginTop: 8, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8,
  },
  pendingText: { fontSize: 12, color: '#ffe9b0' },
  telegramBtn: {
    fontSize: 12, padding: '7px 12px', borderRadius: 999, border: 'none',
    background: '#2AABEE', color: '#fff', fontWeight: 700, cursor: 'pointer',
    textDecoration: 'none', whiteSpace: 'nowrap',
  },
  empty: { color: '#8a86a8', fontSize: 13, textAlign: 'center', padding: 12 },
  error: { color: '#ffb4b4', fontSize: 12, marginTop: 6 },
};

export default function EmergencyContacts() {
  const [contacts, setContacts] = useState([]);
  const [name, setName] = useState('');
  const [relationship, setRelationship] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const loadContacts = useCallback(async () => {
    try {
      const res = await authFetch('/contacts');
      if (!res.ok) throw new Error('No se pudieron cargar los contactos');
      setContacts(await res.json());
    } catch (e) {
      setError(e.message);
    }
  }, []);

  useEffect(() => {
    loadContacts();
    // Refresca cada 10s para detectar cuando el contacto activa el bot,
    // sin que la usuaria tenga que recargar la página manualmente.
    const interval = setInterval(loadContacts, 10000);
    return () => clearInterval(interval);
  }, [loadContacts]);

  const handleAdd = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await authFetch('/contacts', {
        method: 'POST',
        body: JSON.stringify({ name, relationship }),
      });
      if (!res.ok) throw new Error('No se pudo agregar el contacto');
      setName(''); setRelationship('');
      await loadContacts();
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await authFetch(`/contacts/${id}`, { method: 'DELETE' });
      setContacts((prev) => prev.filter((c) => c.id !== id));
    } catch {
      setError('No se pudo eliminar el contacto');
    }
  };

  return (
    <div style={S.container}>
      <div style={S.title}>🆘 Contactos de emergencia</div>

      <form onSubmit={handleAdd}>
        <div style={S.row}>
          <input style={S.input} placeholder="Nombre" value={name}
                 onChange={(e) => setName(e.target.value)} required />
          <input style={S.input} placeholder="Parentesco" value={relationship}
                 onChange={(e) => setRelationship(e.target.value)} required />
          <button style={S.btnAdd} type="submit" disabled={loading}>
            {loading ? '...' : '+ Agregar'}
          </button>
        </div>
      </form>

      {error && <div style={S.error}>{error}</div>}

      <div style={{ marginTop: 14 }}>
        {contacts.length === 0 && <div style={S.empty}>Aún no tienes contactos registrados.</div>}
        {contacts.map((c) => (
          <div key={c.id} style={S.card}>
            <div style={S.cardTop}>
              <div style={S.cardInfo}>
                <div style={S.cardName}>{c.name}</div>
                <div style={S.cardMeta}>{c.relationship}</div>
              </div>
              <button style={S.btnDelete} onClick={() => handleDelete(c.id)}>Eliminar</button>
            </div>

            {c.linked ? (
              <div style={S.statusLinked}>✅ Vinculado — recibirá las alertas por Telegram</div>
            ) : (
              <div style={S.statusPending}>
                <span style={S.pendingText}>⏳ Falta activar</span>
                <a
                  style={S.telegramBtn}
                  href={c.telegram_link}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  📩 Enviar link de activación
                </a>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}