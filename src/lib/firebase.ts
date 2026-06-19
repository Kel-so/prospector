import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getAI, GoogleAIBackend } from "firebase/ai";

const firebaseConfig = {
  projectId: "prospector-crm-2026",
  appId: "1:166048639775:web:0d0b128015a7e3e5341e2a",
  storageBucket: "prospector-crm-2026.firebasestorage.app",
  apiKey: "AIzaSyCF2NcUxLXMXIZNCwR2dOsfR3u0DAmxGjY",
  authDomain: "prospector-crm-2026.firebaseapp.com",
  messagingSenderId: "166048639775",
};

// Initialize Firebase only if it hasn't been initialized already
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

const db = getFirestore(app);
const auth = getAuth(app);
const ai = getAI(app, { backend: new GoogleAIBackend() });

export { app, db, auth, ai };
