"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { authErrorMessage, useAuth } from "@/components/AuthProvider";
import { Field } from "@/components/ui";

export default function ForgotPasswordPage() {
  const { resetPassword, configured } = useAuth();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setError(""); setMsg("");
    try { await resetPassword(email); setMsg("If an account exists for this email, a reset link has been sent. Check your inbox and spam folder."); }
    catch (err) { setError(authErrorMessage(err)); } finally { setBusy(false); }
  };

  return (
    <>
      <h1 className="text-2xl font-extrabold">Reset password</h1>
      <p className="mb-5 mt-1 text-sm text-white/60">We will email you a secure reset link.</p>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Email"><input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
        {error && <p className="text-sm text-red-300" role="alert">{error}</p>}
        {msg && <p className="text-sm text-emerald-300" role="status">{msg}</p>}
        <button className="btn btn-primary w-full" disabled={busy || !configured}>{busy ? "Sending…" : "Send reset link"}</button>
      </form>
      <p className="mt-5 text-center text-sm"><Link href="/login" className="text-soft hover:underline">← Back to log in</Link></p>
    </>
  );
}
