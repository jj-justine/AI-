import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged, signInAnonymously } from 'firebase/auth';
import { auth, signInWithGoogle, db, OperationType, handleFirestoreError } from '../lib/firebase';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { toast } from 'react-hot-toast';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  signInAsGuest: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSigningIn, setIsSigningIn] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // Sync user to Firestore
        const userRef = doc(db, 'users', user.uid);
        try {
          const userSnap = await getDoc(userRef);
          if (!userSnap.exists()) {
            const userData: any = {
              uid: user.uid,
              createdAt: serverTimestamp(),
              isAnonymous: user.isAnonymous
            };

            if (user.email) userData.email = user.email;
            if (user.displayName) userData.displayName = user.displayName;
            if (user.photoURL) userData.photoURL = user.photoURL;

            await setDoc(userRef, userData);
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
        }
      }
      setUser(user);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const login = async () => {
    if (isSigningIn) return;
    try {
      setIsSigningIn(true);
      await signInWithGoogle();
    } catch (error: any) {
      console.error("Google login failed:", error);
      if (error.code === 'auth/popup-blocked') {
        toast.error("Sign-in popup was blocked by your browser. Please allow popups for this site.");
      } else if (error.code === 'auth/cancelled-popup-request') {
        // Ignore this error as it usually means user closed popup or a new one was opened
      } else {
        toast.error("Failed to sign in with Google.");
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const signInAsGuest = async () => {
    if (isSigningIn) return;
    try {
      setIsSigningIn(true);
      await signInAnonymously(auth);
    } catch (error: any) {
      console.error("Guest login failed:", error);
      if (error.code === 'auth/admin-restricted-operation') {
        toast.error("Anonymous authentication is disabled. Please enable it in the Firebase Console (Build > Authentication > Sign-in method).", { duration: 6000 });
      } else {
        toast.error("Failed to sign in as guest.");
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const logout = async () => {
    await auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ user, loading: loading || isSigningIn, login, logout, signInAsGuest }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
