import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBLJcaNVF-qReszHwFkaQ0G8qDtBfxCJ08",
  authDomain: "artiqon-a7fd1.firebaseapp.com",
  projectId: "artiqon-a7fd1",
  storageBucket: "artiqon-a7fd1.firebasestorage.app",
  messagingSenderId: "47772005721",
  appId: "1:47772005721:web:756dd628595fa152604848",
};

export const isConfigured = !Object.values(firebaseConfig).includes("PASTE_HERE");

const app = isConfigured ? initializeApp(firebaseConfig) : null;
export const auth = app ? getAuth(app) : null;
export const db = app ? getFirestore(app) : null;