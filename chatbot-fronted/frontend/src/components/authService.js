import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { auth } from './firebase';

const API_URL = 'http://192.168.56.1:8000';

// ── Registro ───────────────────────────────────────────────
export async function registerUser(name, email, password) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);

  const idToken = await cred.user.getIdToken();
  const res = await fetch(`${API_URL}/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({ name, email }),
  });
  if (!res.ok) throw new Error('No se pudo crear el perfil en el servidor');

  return cred.user;
}

// ── Login ─────────────────────────────────────────────────
export async function loginUser(email, password) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

// ── Logout ────────────────────────────────────────────────
export function logoutUser() {
  return signOut(auth);
}

// ── Observador de sesión
export function subscribeToAuthChanges(callback) {
  return onAuthStateChanged(auth, callback);
}


export async function authFetch(path, options = {}) {
  const user = auth.currentUser;
  if (!user) throw new Error('No hay sesión activa');

  const idToken = await user.getIdToken();
  return fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
      ...(options.headers || {}),
    },
  });
}

export { API_URL };