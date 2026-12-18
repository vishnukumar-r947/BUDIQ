import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { signInWithPopup, signOut } from 'firebase/auth';
import { getFirebaseAuth, isFirebaseConfigured } from '../services/firebaseConfig';
import type { UserProfile } from '../types';

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface AuthContextValue {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  showIntro: boolean;
  firebaseReady: boolean;
  loginWithEmail: (email: string, password: string, remember: boolean) => Promise<AuthResult>;
  signupWithEmail: (name: string, email: string, password: string) => Promise<AuthResult>;
  loginWithGoogle: () => Promise<AuthResult>;
  enterDemoSession: (name?: string) => void;
  logout: () => Promise<void>;
  completeIntro: () => void;
  updateProfile: (patch: Partial<Pick<UserProfile, 'name' | 'email' | 'roleTitle' | 'avatarUrl'>>) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const USER_STORAGE_KEY = 'budiq-auth-user';

function loadStoredUser(): UserProfile | null {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY) || sessionStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UserProfile;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(loadStoredUser);
  const [isLoading, setIsLoading] = useState(false);
  const [showIntro, setShowIntro] = useState(false);

  const persistUser = useCallback((next: UserProfile | null, remember = true) => {
    setUser(next);
    if (!next) {
      localStorage.removeItem(USER_STORAGE_KEY);
      sessionStorage.removeItem(USER_STORAGE_KEY);
      return;
    }
    const serialized = JSON.stringify(next);
    if (remember) {
      localStorage.setItem(USER_STORAGE_KEY, serialized);
      sessionStorage.removeItem(USER_STORAGE_KEY);
    } else {
      sessionStorage.setItem(USER_STORAGE_KEY, serialized);
      localStorage.removeItem(USER_STORAGE_KEY);
    }
  }, []);

  const loginWithEmail = useCallback(
    async (email: string, _password: string, remember: boolean): Promise<AuthResult> => {
      setIsLoading(true);
      await new Promise((r) => setTimeout(r, 650));
      setIsLoading(false);

      const cleanName = email.split('@')[0]?.replace(/[._-]/g, ' ') || 'Developer';
      const formattedName = cleanName.replace(/\b\w/g, (c) => c.toUpperCase());

      persistUser(
        {
          uid: `demo-${Date.now()}`,
          name: formattedName,
          email: email.trim(),
          provider: 'demo',
          roleTitle: 'Full-Stack Learner (Demo Session)',
          joinedAt: new Date().toISOString().slice(0, 10),
        },
        remember
      );
      setShowIntro(true);
      return { ok: true };
    },
    [persistUser]
  );

  const signupWithEmail = useCallback(
    async (name: string, email: string, _password: string): Promise<AuthResult> => {
      setIsLoading(true);
      await new Promise((r) => setTimeout(r, 700));
      setIsLoading(false);

      persistUser(
        {
          uid: `demo-${Date.now()}`,
          name: name.trim(),
          email: email.trim(),
          provider: 'demo',
          roleTitle: 'Developer Explorer (Demo Session)',
          joinedAt: new Date().toISOString().slice(0, 10),
        },
        true
      );
      setShowIntro(true);
      return { ok: true };
    },
    [persistUser]
  );

  const loginWithGoogle = useCallback(async (): Promise<AuthResult> => {
    const fb = getFirebaseAuth();
    if (!fb) {
      return {
        ok: false,
        error:
          'Google Sign-In requires Firebase credentials in .env (VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_APP_ID). Use Demo Mode below to explore BUDIQ immediately.',
      };
    }

    setIsLoading(true);
    try {
      const cred = await signInWithPopup(fb.auth, fb.googleProvider);
      const fbUser = cred.user;
      persistUser(
        {
          uid: fbUser.uid,
          name: fbUser.displayName || 'BUDIQ Developer',
          email: fbUser.email || 'developer@budiq.dev',
          avatarUrl: fbUser.photoURL || undefined,
          provider: 'google',
          roleTitle: 'Verified Google Account',
          joinedAt: new Date().toISOString().slice(0, 10),
        },
        true
      );
      setShowIntro(true);
      return { ok: true };
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return { ok: false, error: 'Google sign-in was cancelled before completion.' };
      }
      if (code === 'auth/popup-blocked') {
        return { ok: false, error: 'Popup was blocked by your browser. Allow popups and try again.' };
      }
      return {
        ok: false,
        error: `Google authentication failed (${code || 'network-or-config-error'}). Verify Firebase authorized domains.`,
      };
    } finally {
      setIsLoading(false);
    }
  }, [persistUser]);

  const enterDemoSession = useCallback(
    (name = 'Aarav Mehta') => {
      persistUser(
        {
          uid: 'demo-user-01',
          name,
          email: 'aarav.mehta@budiq.demo',
          provider: 'demo',
          roleTitle: 'Demo Workspace Learner',
          joinedAt: '2026-10-12',
        },
        true
      );
      setShowIntro(true);
    },
    [persistUser]
  );

  const logout = useCallback(async () => {
    const fb = getFirebaseAuth();
    if (fb && user?.provider === 'google') {
      try {
        await signOut(fb.auth);
      } catch {
        // Proceed with local cleanup even if offline
      }
    }
    setShowIntro(false);
    persistUser(null);
  }, [persistUser, user?.provider]);

  const completeIntro = useCallback(() => {
    setShowIntro(false);
  }, []);

  const updateProfile = useCallback(
    (patch: Partial<Pick<UserProfile, 'name' | 'email' | 'roleTitle' | 'avatarUrl'>>) => {
      if (!user) return;
      persistUser({ ...user, ...patch }, true);
    },
    [persistUser, user]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      showIntro,
      firebaseReady: isFirebaseConfigured,
      loginWithEmail,
      signupWithEmail,
      loginWithGoogle,
      enterDemoSession,
      logout,
      completeIntro,
      updateProfile,
    }),
    [
      user,
      isLoading,
      showIntro,
      loginWithEmail,
      signupWithEmail,
      loginWithGoogle,
      enterDemoSession,
      logout,
      completeIntro,
      updateProfile,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
