import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDJZTJNKF5tzYHopjS1GRdRRoIKkXlWLdA",
  authDomain: "studenttrack-335fa.firebaseapp.com",
  projectId: "studenttrack-335fa",
  storageBucket: "studenttrack-335fa.firebasestorage.app",
  messagingSenderId: "811763881930",
  appId: "1:811763881930:web:497138082041ade0bde133"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);