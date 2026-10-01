// AccountPanel.jsx
// Modal que engancha el login/registro y la gestión de contactos de
// emergencia al ícono de usuario que ya existe en el nav de Amaris.
import React from 'react';
import AuthForm from './AuthForm';
import EmergencyContacts from './EmergencyContacts';
import { logoutUser } from './authService';

const S = {
  backdrop: {
    position: 'fixed', inset: 0, background: 'rgba(10,10,20,0.6)',
    zIndex: 1000, display: 'flex', alignItems: 'flex-start',
    justifyContent: 'center', overflowY: 'auto', padding: '40px 16px',
  },
  panel: { width: '100%', maxWidth: 520, position: 'relative' },
  closeBtn: {
    position: 'absolute', top: -6, right: -6, width: 32, height: 32,
    borderRadius: '50%', border: 'none', background: '#2d2d4e', color: '#fff',
    cursor: 'pointer', fontSize: 16, zIndex: 1,
  },
  profileCard: {
    maxWidth: 480, margin: '0 auto 12px', padding: '14px 20px',
    background: '#1a1a2e', borderRadius: 16, color: '#e2d9f3',
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
  },
  profileName: { fontWeight: 700, fontSize: 14 },
  profileEmail: { fontSize: 12, color: '#a68fd6' },
  logoutBtn: {
    background: 'transparent', border: '1px solid #ffb4b4', color: '#ffb4b4',
    borderRadius: 999, padding: '6px 14px', cursor: 'pointer', fontSize: 12,
  },
};

export default function AccountPanel({ user, onClose }) {
  return (
    <div style={S.backdrop} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={S.panel}>
        <button style={S.closeBtn} onClick={onClose}>✕</button>

        {!user ? (
          <AuthForm onAuthSuccess={onClose} />
        ) : (
          <>
            <div style={S.profileCard}>
              <div>
                <div style={S.profileName}>{user.email}</div>
                <div style={S.profileEmail}>Sesión activa</div>
              </div>
              <button style={S.logoutBtn} onClick={() => { logoutUser(); onClose(); }}>
                Cerrar sesión
              </button>
            </div>
            <EmergencyContacts />
          </>
        )}
      </div>
    </div>
  );
}