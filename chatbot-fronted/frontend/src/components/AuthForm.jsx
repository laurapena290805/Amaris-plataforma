// AuthForm.jsx
import React, { useState } from 'react';
import { registerUser, loginUser } from './authService';

const S = {
  container: {
    maxWidth: 380, margin: '40px auto', padding: 24,
    background: '#1a1a2e', borderRadius: 16, color: '#e2d9f3',
  },
  title: { fontSize: 20, fontWeight: 700, marginBottom: 16, textAlign: 'center' },
  input: {
    width: '100%', padding: '10px 12px', marginBottom: 10,
    borderRadius: 8, border: '1px solid #3a3a5c', background: '#0d0d1a',
    color: '#fff', fontSize: 14, boxSizing: 'border-box',
  },
  btn: {
    width: '100%', padding: '12px', borderRadius: 999, border: 'none',
    background: '#6b4fa8', color: '#fff', fontWeight: 700, cursor: 'pointer', marginTop: 6,
  },
  toggle: {
    marginTop: 14, textAlign: 'center', fontSize: 13, color: '#a68fd6',
    cursor: 'pointer', textDecoration: 'underline',
  },
  error: { color: '#ffb4b4', fontSize: 13, marginTop: 8, textAlign: 'center' },
};

export default function AuthForm({ onAuthSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = mode === 'register'
        ? await registerUser(name, email, password)
        : await loginUser(email, password);
      onAuthSuccess?.(user);
    } catch (err) {
      setError(traducirError(err.code) || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={S.container}>
      <h2 style={S.title}>{mode === 'register' ? '🔐 Crear cuenta' : '🔓 Iniciar sesión'}</h2>
      <form onSubmit={handleSubmit}>
        {mode === 'register' && (
          <input
            style={S.input}
            placeholder="Nombre completo"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        )}
        <input
          style={S.input}
          type="email"
          placeholder="Correo electrónico"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          style={S.input}
          type="password"
          placeholder="Contraseña (mín. 6 caracteres)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={6}
          required
        />
        <button style={S.btn} type="submit" disabled={loading}>
          {loading ? 'Cargando...' : mode === 'register' ? 'Registrarme' : 'Entrar'}
        </button>
      </form>

      {error && <div style={S.error}>{error}</div>}

      <div style={S.toggle} onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
        {mode === 'login' ? '¿No tienes cuenta? Regístrate' : '¿Ya tienes cuenta? Inicia sesión'}
      </div>
    </div>
  );
}

function traducirError(code) {
  const map = {
    'auth/email-already-in-use': 'Ese correo ya está registrado.',
    'auth/invalid-email': 'Correo inválido.',
    'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres.',
    'auth/user-not-found': 'No existe una cuenta con ese correo.',
    'auth/wrong-password': 'Contraseña incorrecta.',
    'auth/invalid-credential': 'Correo o contraseña incorrectos.',
  };
  return map[code];
}