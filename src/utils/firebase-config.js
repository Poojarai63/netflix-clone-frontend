// firebase-config.js

import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyB22_HTYAsEVp3oRw5dU9wd51DWq-xsr4M",
  authDomain: "netflix-clone-fb6f2.firebaseapp.com",
  projectId: "netflix-clone-fb6f2",
  storageBucket: "netflix-clone-fb6f2.appspot.com",
  messagingSenderId: "899847819394",
  appId: "1:899847819394:web:6a3167b8c80cdf9015e49b",
  measurementId: "G-S7CKTT2LQZ",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export Auth
export const firebaseAuth = getAuth(app);