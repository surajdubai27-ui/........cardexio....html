"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { authErrorMessage, useAuth } from "@/components/AuthProvider";
import { ConfigNotice, Field, Logo } from "@/components/ui";

export default function AdminLogin() {
  const { signIn, signInGoogle, user, isAdmin, ready, logout, configured } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => { if (ready && user && isAdmin) router.replace("/admin"); }, [ready, user, isAdmin, router]);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true); setError("");
    try { await fn(); } catch (e) { setError(authErrorMessage(e)); } finally { setBusy(false); }
  };
  const submit = (e: FormEvent) => { e.preventDefault(); void run(() => signIn(email, password)); };

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-4">
      <div className="mb-6"><Logo /></div>
      <div className="w-full max-w-sm"><ConfigNotice />
        <div className="card glow p-6">
          <span className="chip border-gold/40 text-gold">ADMIN ACCESS</span>
          <h1 className="mb-4 mt-2 text-xl font-extrabold">Admin login</h1>
          {ready && user && !isAdmin ? (
            <div className="space-y-3 text-sm"><p className="text-red-300" role="alert">{user.email} is not an approved admin (or the email is unverified).</p><button className="btn btn-danger w-full" onClick={() => logout()}>Sign out</button></div>
          ) : (
            <>
              <form onSubmit={submit} className="space-y-4">
                <Field label="Admin email"><input className="input" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
                <Field label="Password"><input className="input" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
                {error && <p className="text-sm text-red-300" role="alert">{error}</p>}
                <button className="btn btn-primary w-full" disabled={busy || !configured}>{busy ? "Signing in…" : "Log in"}</button>
              </form>
              <button className="btn btn-ghost mt-3 w-full" disabled={busy || !configured} onClick={() => run(signInGoogle)}>Continue with Google</button>
            </>
          )}
          <p className="mt-4 text-center text-xs text-white/45">Authorisation is verified against the server rules — the UI alone never grants admin power.</p>
        </div>
        <p className="mt-4 text-center text-sm"><Link href="/home" className="text-soft">← Back to website</Link></p>
      </div>
    </div>
  );
}
