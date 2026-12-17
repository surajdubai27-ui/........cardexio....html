"use client";
import { useEffect, useRef, useState } from "react";
import { doc, onSnapshot, type DocumentReference, type Firestore, type Query } from "firebase/firestore";
import { getFirebase, isFirebaseConfigured } from "./firebase/config";

interface State<T> {
  data: T;
  loading: boolean;
  error: string | null;
}

/** Realtime collection/query listener. `key` must change whenever the query changes; null key = disabled. */
export function useCollection<T>(build: (db: Firestore) => Query | null, key: string | null): State<(T & { id: string })[]> {
  const [state, setState] = useState<State<(T & { id: string })[]>>({ data: [], loading: key !== null, error: null });
  const builder = useRef(build);
  builder.current = build;

  useEffect(() => {
    if (key === null || !isFirebaseConfigured) {
      setState({ data: [], loading: false, error: null });
      return;
    }
    setState((s) => ({ ...s, loading: true }));
    const q = builder.current(getFirebase().db);
    if (!q) {
      setState({ data: [], loading: false, error: null });
      return;
    }
    return onSnapshot(
      q,
      (snap) => setState({ data: snap.docs.map((d) => ({ id: d.id, ...(d.data() as T) })), loading: false, error: null }),
      (e) => setState({ data: [], loading: false, error: e.code === "permission-denied" ? "permission-denied" : e.message }),
    );
  }, [key]);

  return state;
}

export function useDocument<T>(build: (db: Firestore) => DocumentReference | null, key: string | null): State<(T & { id: string }) | null> {
  const [state, setState] = useState<State<(T & { id: string }) | null>>({ data: null, loading: key !== null, error: null });
  const builder = useRef(build);
  builder.current = build;

  useEffect(() => {
    if (key === null || !isFirebaseConfigured) {
      setState({ data: null, loading: false, error: null });
      return;
    }
    setState((s) => ({ ...s, loading: true }));
    const ref = builder.current(getFirebase().db);
    if (!ref) {
      setState({ data: null, loading: false, error: null });
      return;
    }
    return onSnapshot(
      ref,
      (snap) => setState({ data: snap.exists() ? ({ id: snap.id, ...(snap.data() as T) }) : null, loading: false, error: null }),
      (e) => setState({ data: null, loading: false, error: e.code === "permission-denied" ? "permission-denied" : e.message }),
    );
  }, [key]);

  return state;
}

export { doc };
