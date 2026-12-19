import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyBDFFAdhQY4k0rM1c5pzqT_MA7qZaButIE",
  authDomain: "sunnet-6.firebaseapp.com",
  projectId: "sunnet-6",
  storageBucket: "sunnet-6.firebasestorage.app",
  messagingSenderId: "781989381342",
  appId: "1:781989381342:web:cfde34b0129357b8f9ae4f",
  measurementId: "G-43J4HDPTY5"
};

export const firebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(firebaseApp);
export const db = getFirestore(firebaseApp);
export const storage = getStorage(firebaseApp);
