import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyBVtC4QDpi3S1GibnAV1VpzAMJ8Rg1Gqe0",
  authDomain: "gdg-photo-archive.firebaseapp.com",
  databaseURL: "https://gdg-photo-archive-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "gdg-photo-archive",
  storageBucket: "gdg-photo-archive.firebasestorage.app",
  messagingSenderId: "788709758331",
  appId: "1:788709758331:web:a39b134e17fabcc94219de",
  measurementId: "G-GBY8VMMEE0"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export Firebase services
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
export const storage = getStorage(app);
