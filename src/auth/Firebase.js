import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyCuRHY07KhpFvAcTEkbh-_DGNUB4_LVYJI",
  authDomain: "pop-a-ballon-cf32f.firebaseapp.com",
  projectId: "pop-a-ballon-cf32f",
  storageBucket: "pop-a-ballon-cf32f.firebasestorage.app",
  messagingSenderId: "145779050214",
  appId: "1:145779050214:web:3ff85ec309ca499cf95d27",
  measurementId: "G-FNREGW6SVT"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);
export const provider = new GoogleAuthProvider();