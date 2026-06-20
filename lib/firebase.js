import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBvpJXESM76Pj0W336J5qr46qlSZXn_pMw",
  authDomain: "bor-central-hospital-system.firebaseapp.com",
  projectId: "bor-central-hospital-system",
  storageBucket: "bor-central-hospital-system.appspot.com",
  messagingSenderId: "1040888237659",
  appId: "1:1040888237659:web:00d54b4e7d1bfc0918397e"
};

// IMPORTANT: safe init for Next.js
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);

export default app;