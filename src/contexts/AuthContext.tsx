import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, googleProvider } from '@/lib/firebase';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string, name: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Create or update user document in Firestore
const createUserDocument = async (user: User, additionalData?: { name?: string }) => {
  const userRef = doc(db, 'users', user.uid);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    const { email, displayName, photoURL } = user;

    await setDoc(userRef, {
      uid: user.uid,
      email,
      displayName: additionalData?.name || displayName || '',
      photoURL: photoURL || null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      subscription: 'free',
      language: 'bm',
    });

    // Initialize credits for new user
    const creditsRef = doc(db, 'credits', user.uid);
    await setDoc(creditsRef, {
      uid: user.uid,
      dailyCredits: 3,
      maxDailyCredits: 3,
      lastReset: serverTimestamp(),
      totalCreditsUsed: 0,
    });
  }

  return userRef;
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      // IMPORTANT: update UI state immediately (never block login/redirect on Firestore)
      setUser(nextUser);
      setLoading(false);

      // Fire-and-forget profile initialization
      if (nextUser) {
        createUserDocument(nextUser).catch((err) => {
          // Keep auth working even if Firestore is not enabled / blocked by rules / offline
          console.warn('[Auth] Failed to sync user document:', err);
        });
      }
    });

    return () => unsubscribe();
  }, []);

  const signInWithEmail = async (email: string, password: string) => {
    try {
      setError(null);
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err: any) {
      const errorMessage = getFirebaseErrorMessage(err.code);
      setError(errorMessage);
      throw err;
    }
  };

  const signUpWithEmail = async (email: string, password: string, name: string) => {
    try {
      setError(null);
      const result = await createUserWithEmailAndPassword(auth, email, password);

      // Update profile with name
      await updateProfile(result.user, { displayName: name });

      // Fire-and-forget (do not block signup/login on Firestore)
      createUserDocument(result.user, { name }).catch((err) => {
        console.warn('[Auth] Failed to create user document after signup:', err);
      });
    } catch (err: any) {
      const errorMessage = getFirebaseErrorMessage(err.code);
      setError(errorMessage);
      throw err;
    }
  };

  const signInWithGoogle = async () => {
    try {
      setError(null);
      const result = await signInWithPopup(auth, googleProvider);

      // Fire-and-forget (do not block login on Firestore)
      createUserDocument(result.user).catch((err) => {
        console.warn('[Auth] Failed to create user document after Google login:', err);
      });
    } catch (err: any) {
      const errorMessage = getFirebaseErrorMessage(err.code);
      setError(errorMessage);
      throw err;
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (err: any) {
      setError('Failed to log out');
      throw err;
    }
  };

  const resetPassword = async (email: string) => {
    try {
      setError(null);
      await sendPasswordResetEmail(auth, email);
    } catch (err: any) {
      const errorMessage = getFirebaseErrorMessage(err.code);
      setError(errorMessage);
      throw err;
    }
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        signInWithEmail,
        signUpWithEmail,
        signInWithGoogle,
        logout,
        resetPassword,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Firebase error code to user-friendly message mapping
function getFirebaseErrorMessage(code: string): string {
  const errorMessages: Record<string, { bm: string; en: string }> = {
    'auth/email-already-in-use': {
      bm: 'E-mel ini sudah didaftarkan',
      en: 'This email is already registered',
    },
    'auth/invalid-email': {
      bm: 'Format e-mel tidak sah',
      en: 'Invalid email format',
    },
    'auth/operation-not-allowed': {
      bm: 'Operasi tidak dibenarkan',
      en: 'Operation not allowed',
    },
    'auth/weak-password': {
      bm: 'Kata laluan terlalu lemah (minimum 6 aksara)',
      en: 'Password is too weak (minimum 6 characters)',
    },
    'auth/user-disabled': {
      bm: 'Akaun ini telah dinyahaktifkan',
      en: 'This account has been disabled',
    },
    'auth/user-not-found': {
      bm: 'Tiada akaun dengan e-mel ini',
      en: 'No account found with this email',
    },
    'auth/wrong-password': {
      bm: 'Kata laluan salah',
      en: 'Incorrect password',
    },
    'auth/invalid-credential': {
      bm: 'E-mel atau kata laluan salah',
      en: 'Invalid email or password',
    },
    'auth/too-many-requests': {
      bm: 'Terlalu banyak percubaan. Sila cuba lagi kemudian',
      en: 'Too many attempts. Please try again later',
    },
    'auth/popup-closed-by-user': {
      bm: 'Log masuk Google dibatalkan',
      en: 'Google sign-in was cancelled',
    },
    'auth/popup-blocked': {
      bm: 'Popup disekat oleh pelayar. Sila benarkan pop-up dan cuba lagi',
      en: 'Popup was blocked by the browser. Please allow popups and try again',
    },
    'auth/cancelled-popup-request': {
      bm: 'Permintaan log masuk Google dibatalkan. Sila cuba lagi',
      en: 'Google sign-in request was cancelled. Please try again',
    },
    'auth/unauthorized-domain': {
      bm: 'Domain aplikasi ini belum dibenarkan untuk Google login. Tambah domain preview/deployed dalam Firebase > Authentication > Settings > Authorized domains',
      en: 'This app domain is not authorized for Google sign-in. Add your domain in Firebase > Authentication > Settings > Authorized domains',
    },
    'auth/account-exists-with-different-credential': {
      bm: 'Akaun ini sudah wujud dengan kaedah log masuk lain. Sila guna kaedah asal (contoh: e-mel/kata laluan)',
      en: 'An account already exists with a different sign-in method. Please use the original method (e.g., email/password)',
    },
    'auth/network-request-failed': {
      bm: 'Ralat rangkaian. Sila semak sambungan internet',
      en: 'Network error. Please check your internet connection',
    },
  };

  const lang = (localStorage.getItem('autiAlly-language') as 'bm' | 'en') || 'bm';
  return errorMessages[code]?.[lang] || (lang === 'bm' ? 'Ralat berlaku' : 'An error occurred');
}
