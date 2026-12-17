import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

/* TODO: paste your Firebase web-app config here (Firebase console →
   Project settings → Your apps → Config). While these still say
   PASTE_HERE the site runs in DEMO MODE (data saved in the browser only). */
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBLJcaNVF-qReszHwFkaQ0G8qDtBfxCJ08",
  authDomain: "artiqon-a7fd1.firebaseapp.com",
  projectId: "artiqon-a7fd1",
  storageBucket: "artiqon-a7fd1.firebasestorage.app",
  messagingSenderId: "47772005721",
  appId: "1:47772005721:web:756dd628595fa152604848",
  measurementId: "G-5LKTX64N1H"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);