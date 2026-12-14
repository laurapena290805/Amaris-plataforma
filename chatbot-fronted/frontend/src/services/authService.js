import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth';
import { auth } from './firebase';
import { API_URL } from '../config';
import { warmUpLocation } from './location';

export async function registerUser(name, email, password) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  try { await updateProfile(cred.user, { displayName: name }); } catch { /* el nombre también se guarda en el servidor */ }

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

export async function loginUser(email, password) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

export function logoutUser() {
  return signOut(auth);
}

export function subscribeToAuthChanges(callback) {
  return onAuthStateChanged(auth, (user) => {
    if (user) warmUpLocation();
    callback(user);
  });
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