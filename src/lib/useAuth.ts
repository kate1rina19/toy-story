import { createContext, createElement, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, signInWithPopup, signOut as firebaseSignOut } from 'firebase/auth';
import type { User } from 'firebase/auth';
import { auth, firebaseConfigured, googleAuthProvider } from './firebase';

function requireConfig() {
  if (!firebaseConfigured) throw new Error('Налаштуйте Firebase для входу.');
}

function useAuthState() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(firebaseConfigured);
  useEffect(() => {
    if (!firebaseConfigured) return;
    return onAuthStateChanged(auth, (current) => {
      setUser(current);
      setLoading(false);
    }, () => setLoading(false));
  }, []);
  return {
    user, loading,
    signIn: async (email: string, password: string) => {
      requireConfig();
      return signInWithEmailAndPassword(auth, email, password);
    },
    signUp: async (email: string, password: string) => {
      requireConfig();
      return createUserWithEmailAndPassword(auth, email, password);
    },
    signInWithGoogle: async () => {
      requireConfig();
      return signInWithPopup(auth, googleAuthProvider);
    },
    signOut: () => firebaseSignOut(auth),
  };
}

const AuthContext = createContext<ReturnType<typeof useAuthState> | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const state = useAuthState();
  return createElement(AuthContext.Provider, { value: state }, children);
}
export function useAuth() {
  const state = useContext(AuthContext);
  if (!state) throw new Error('AuthProvider is required');
  return state;
}
