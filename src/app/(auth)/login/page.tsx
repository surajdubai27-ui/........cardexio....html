"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { authErrorMessage, useAuth } from "@/components/AuthProvider";
import { Field } from "@/components/ui";

function safeNext(): string {
  if (typeof window === "undefined") return "/home";
  const n = new URLSearchParams(window.location.search).get("next") ?? "";
  return n.startsWith("/") && !n.startsWith("//") ? n : "/home";
}

export default function LoginPage() {
  const { signIn, signInGoogle, configured } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async (fn: () => Promise<void>) => {
    setBusy(true); setError("");
    try { await fn(); router.replace(safeNext()); } catch (e) { setError(authErrorMessage(e)); } finally { setBusy(false); }
  };
  const submit = (e: FormEvent) => { e.preventDefault(); void run(() => signIn(email, password)); };

  return (
    <>
      <h1 className="text-2xl font-extrabold">Welcome back, Hunter</h1>
      <p className="mb-5 mt-1 text-sm text-white/60">Log in with the same account you use in the CARDEXIO app.</p>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Email"><input className="input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
        <Field label="Password"><input className="input" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
        {error && <p className="text-sm text-red-300" role="alert">{error}</p>}
        <button className="btn btn-primary w-full" disabled={busy || !configured}>{busy ? "Signing in…" : "Log in"}</button>
      </form>
      <div className="my-4 flex items-center gap-3 text-xs text-white/40"><span className="h-px flex-1 bg-line" />OR<span className="h-px flex-1 bg-line" /></div>
      <button className="btn btn-ghost w-full" disabled={busy || !configured} onClick={() => run(signInGoogle)}>
        <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3A12 12 0 1 1 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7A20 20 0 1 0 44 24c0-1.3-.1-2.7-.4-3.9z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8A12 12 0 0 1 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7A20 20 0 0 0 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2A12 12 0 0 1 12.7 28l-6.5 5A20 20 0 0 0 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3a12 12 0 0 1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.7-.4-3.9z"/></svg>
        Continue with Google
      </button>
      <div className="mt-5 flex justify-between text-sm">
        <Link href="/forgot-password" className="text-soft hover:underline">Forgot password?</Link>
        <Link href="/register" className="text-soft hover:underline">Create account</Link>
      </div>
    </>
  );
}
