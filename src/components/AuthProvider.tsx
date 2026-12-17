"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  createUserWithEmailAndPassword, GoogleAuthProvider, onAuthStateChanged, sendPasswordResetEmail,
  sendEmailVerification, signInWithEmailAndPassword, signInWithPopup, signOut, updateProfile, type User,
} from "firebase/auth";
import { collection, doc, getDoc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";
import { ADMIN_EMAIL, getFirebase, isFirebaseConfigured } from "@/lib/firebase/config";
import { COL, type AppUpdate, type SiteSettings, type Tier, type UserProfile } from "@/lib/types";
import { membershipActive } from "@/lib/access";

interface Ctx {
  configured: boolean;
  ready: boolean;
  user: User | null;
  profile: UserProfile | null;
  membership: Tier;
  unlocked: Set<string>;
  isAdmin: boolean;
  settings: SiteSettings;
  appUpdate: AppUpdate;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signInGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
}

const AuthCtx = createContext<Ctx | null>(null);
export const useAuth = () => {
  const c = useContext(AuthCtx);
  if (!c) throw new Error("useAuth outside provider");
  return c;
};

/** Create users/{uid} ONLY if missing. Never overwrites existing Android-app data. New users are always FREE. */
async function ensureUserDoc(user: User, name?: string) {
  const { db } = getFirebase();
  const ref = doc(db, COL.users, user.uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, {
      name: name ?? user.displayName ?? "",
      email: user.email ?? "",
      photoURL: user.photoURL ?? "",
      membership: "FREE",
      createdAt: serverTimestamp(),
    });
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(!isFirebaseConfigured);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [unlocked, setUnlocked] = useState<Set<string>>(new Set());
  const [settings, setSettings] = useState<SiteSettings>({});
  const [appUpdate, setAppUpdate] = useState<AppUpdate>({});

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    const { auth } = getFirebase();
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      setReady(true);
      if (u) ensureUserDoc(u).catch(() => undefined);
    });
  }, []);

  // Public settings
  useEffect(() => {
    if (!isFirebaseConfigured) return;
    const { db } = getFirebase();
    const a = onSnapshot(doc(db, COL.settings, "site"), (s) => setSettings((s.data() as SiteSettings) ?? {}), () => undefined);
    const b = onSnapshot(doc(db, COL.settings, "appUpdate"), (s) => setAppUpdate((s.data() as AppUpdate) ?? {}), () => undefined);
    return () => { a(); b(); };
  }, []);

  // Profile + unlocked courses (realtime => Android changes appear instantly)
  useEffect(() => {
    if (!isFirebaseConfigured || !user) {
      setProfile(null);
      setUnlocked(new Set());
      return;
    }
    const { db } = getFirebase();
    const a = onSnapshot(doc(db, COL.users, user.uid), (s) => setProfile(s.exists() ? { id: s.id, ...(s.data() as Omit<UserProfile, "id">) } : null), () => undefined);
    const b = onSnapshot(collection(db, COL.users, user.uid, COL.unlocked), (s) => setUnlocked(new Set(s.docs.map((d) => d.id))), () => undefined);
    return () => { a(); b(); };
  }, [user]);

  const signIn = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(getFirebase().auth, email.trim(), password);
  }, []);

  const signUp = useCallback(async (name: string, email: string, password: string) => {
    const cred = await createUserWithEmailAndPassword(getFirebase().auth, email.trim(), password);
    await updateProfile(cred.user, { displayName: name });
    await ensureUserDoc(cred.user, name);
    sendEmailVerification(cred.user).catch(() => undefined);
  }, []);

  const signInGoogle = useCallback(async () => {
    const cred = await signInWithPopup(getFirebase().auth, new GoogleAuthProvider());
    await ensureUserDoc(cred.user);
  }, []);

  const logout = useCallback(async () => { await signOut(getFirebase().auth); }, []);
  const resetPassword = useCallback(async (email: string) => { await sendPasswordResetEmail(getFirebase().auth, email.trim()); }, []);

  const value = useMemo<Ctx>(() => {
    const emailAdmin = !!user?.email && user.email.toLowerCase() === ADMIN_EMAIL && user.emailVerified;
    return {
      configured: isFirebaseConfigured, ready, user, profile, unlocked, settings, appUpdate,
      membership: membershipActive(profile?.membership, profile?.membershipExpiry),
      isAdmin: emailAdmin || profile?.role === "admin",
      signIn, signUp, signInGoogle, logout, resetPassword,
    };
  }, [user, ready, profile, unlocked, settings, appUpdate, signIn, signUp, signInGoogle, logout, resetPassword]);

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export const authErrorMessage = (e: unknown): string => {
  const code = (e as { code?: string })?.code ?? "";
  const map: Record<string, string> = {
    "auth/invalid-credential": "Incorrect email or password.",
    "auth/wrong-password": "Incorrect email or password.",
    "auth/user-not-found": "No account found with this email.",
    "auth/email-already-in-use": "An account with this email already exists.",
    "auth/weak-password": "Password must be at least 6 characters.",
    "auth/invalid-email": "Enter a valid email address.",
    "auth/too-many-requests": "Too many attempts. Try again later.",
    "auth/popup-closed-by-user": "Google sign-in was cancelled.",
    "auth/unauthorized-domain": "This domain is not authorised in Firebase Authentication → Settings → Authorized domains.",
    "auth/network-request-failed": "Network error. Check your connection.",
  };
  return map[code] ?? (e as Error)?.message ?? "Something went wrong.";
};
