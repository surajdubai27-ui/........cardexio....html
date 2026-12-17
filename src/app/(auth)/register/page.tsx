"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { authErrorMessage, useAuth } from "@/components/AuthProvider";
import { Field } from "@/components/ui";

export default function RegisterPage() {
  const { signUp, signInGoogle, configured } = useAuth();
  const router = useRouter();
  const [f, setF] = useState({ name: "", email: "", password: "", confirm: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (f.name.trim().length < 2) return setError("Enter your full name.");
    if (f.password.length < 6) return setError("Password must be at least 6 characters.");
    if (f.password !== f.confirm) return setError("Passwords do not match.");
    setBusy(true);
    try { await signUp(f.name.trim(), f.email, f.password); router.replace("/home"); } catch (err) { setError(authErrorMessage(err)); } finally { setBusy(false); }
  };

  return (
    <>
      <h1 className="text-2xl font-extrabold">Join the Shadow Hunters</h1>
      <p className="mb-5 mt-1 text-sm text-white/60">New accounts start on the FREE tier.</p>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Full name"><input className="input" autoComplete="name" required value={f.name} onChange={set("name")} /></Field>
        <Field label="Email"><input className="input" type="email" autoComplete="email" required value={f.email} onChange={set("email")} /></Field>
        <Field label="Password"><input className="input" type="password" autoComplete="new-password" required value={f.password} onChange={set("password")} /></Field>
        <Field label="Confirm password"><input className="input" type="password" autoComplete="new-password" required value={f.confirm} onChange={set("confirm")} /></Field>
        {error && <p className="text-sm text-red-300" role="alert">{error}</p>}
        <button className="btn btn-primary w-full" disabled={busy || !configured}>{busy ? "Creating…" : "Create account"}</button>
      </form>
      <button className="btn btn-ghost mt-3 w-full" disabled={busy || !configured} onClick={async () => { try { await signInGoogle(); router.replace("/home"); } catch (e) { setError(authErrorMessage(e)); } }}>Sign up with Google</button>
      <p className="mt-5 text-center text-sm text-white/60">Already registered? <Link href="/login" className="text-soft hover:underline">Log in</Link></p>
    </>
  );
}
