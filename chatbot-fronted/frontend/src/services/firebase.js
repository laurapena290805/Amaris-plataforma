import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAMdqCu4UuNyr0Ng5_HVGhbqidSswikGs8",
  authDomain: "amaris-8ca1c.firebaseapp.com",
  projectId: "amaris-8ca1c",
  storageBucket: "amaris-8ca1c.firebasestorage.app",
  messagingSenderId: "922763554470",
  appId: "1:922763554470:web:38d000a28d79e5b7cf4e67"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db   = getFirestore(app);
export default app;