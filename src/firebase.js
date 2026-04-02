import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

// Automatically configured via Firebase CLI
const firebaseConfig = {
  apiKey: "AIzaSyBrq6OhJZqM3N3A2EoDPxn2zGcEBYjNxGY",
  authDomain: "wildlytics-prototype.firebaseapp.com",
  projectId: "wildlytics-prototype",
  storageBucket: "wildlytics-prototype.firebasestorage.app",
  messagingSenderId: "83405917640",
  appId: "1:83405917640:web:72418c218ab264eb8404fd"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
