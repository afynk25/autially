import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Firebase configuration
// These are publishable keys - security is handled via Firebase Security Rules
const firebaseConfig = {
  apiKey: "AIzaSyDsLwkKmk7HbqEKM5o-J3he0N6mz0eBZfA",
  authDomain: "autially-b818e.firebaseapp.com",
  projectId: "autially-b818e",
  storageBucket: "autially-b818e.firebasestorage.app",
  messagingSenderId: "914712183336",
  appId: "1:914712183336:web:023cf02970ebbdceba6b1d"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();

// Configure Google provider
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

export default app;
