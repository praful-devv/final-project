import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAmWbzci5TJPTsXoSBheckY2lBO4hROc4s",
  authDomain: "edutrack-pro-23939.firebaseapp.com",
  projectId: "edutrack-pro-23939",
  storageBucket: "edutrack-pro-23939.firebasestorage.app",
  messagingSenderId: "294860671298",
  appId: "1:294860671298:web:9fdb35726eeb7d6b6aa0db",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
