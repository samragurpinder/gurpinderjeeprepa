import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Firebase configuration for your app
const firebaseConfig = {
  apiKey: "AIzaSyDqYjnPmn0b6r2YA2OuQ9Jb3tVqcU-H0hk",
  authDomain: "gurpinderjeeprep.firebaseapp.com",
  projectId: "gurpinderjeeprep",
  storageBucket: "gurpinderjeeprep.appspot.com",
  messagingSenderId: "639118258293",
  appId: "1:639118258293:web:5104961b4204ab500c483c",
  measurementId: "G-N5Z0QZPE84"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
