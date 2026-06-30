// Import the functions you need from the SDKs you need
// 👇 1. CHANGED: Added getApps and getApp to check if Firebase is already running
import { initializeApp, getApps, getApp, FirebaseOptions } from "firebase/app";

// 👇 2. CHANGED: Added getAuth back in for our check
import { initializeAuth, getReactNativePersistence, getAuth } from "firebase/auth";
import AsyncStorage from '@react-native-async-storage/async-storage';

import { getFirestore } from "firebase/firestore"; 
import { getDatabase } from "firebase/database"; 

// Your web app's Firebase configuration (Untouched!)
const firebaseConfig: FirebaseOptions = {
  apiKey: "AIzaSyAoqYsIakFtbz5elVTi1q29cJxHdbq9zvY",
  authDomain: "campus-connect-502c9.firebaseapp.com",
  projectId: "campus-connect-502c9",
  storageBucket: "campus-connect-502c9.firebasestorage.app",
  messagingSenderId: "757884573482",
  appId: "1:757884573482:web:d8077109b3225559fe7053",
  databaseURL: "https://campus-connect-502c9-default-rtdb.europe-west1.firebasedatabase.app"
};

// 👇 3. NEW: The safety check!
let app;
let auth;

// If Firebase hasn't been initialized yet, start it up!
if (getApps().length === 0) {
  app = initializeApp(firebaseConfig);
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage)
  });
} else {
  // If Expo hot-reloaded and Firebase is already running, just grab the existing one!
  app = getApp();
  auth = getAuth(app);
}

// Export our perfectly safe variables
export { auth };
export const db = getFirestore(app);
export const rtdb = getDatabase(app);