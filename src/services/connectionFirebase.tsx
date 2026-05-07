import { getApps, initializeApp } from "firebase/app";
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyC7umD_DSTrIQ7GAPl03zsSKFelZAwXzck",
  authDomain: "pingonet-9b74e.firebaseapp.com",
  databaseURL: "https://pingonet-9b74e-default-rtdb.firebaseio.com",
  projectId: "pingonet-9b74e",
  storageBucket: "pingonet-9b74e.firebasestorage.app",
  messagingSenderId: "212501128019",
  appId: "1:212501128019:web:d4e99ad89d2864213977a6"
};

// Evita inicializar duas vezes (causa o erro duplicate-app)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const auth = getAuth(app);
export const database = getDatabase(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;