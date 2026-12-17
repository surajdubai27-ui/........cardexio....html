"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/components/AuthProvider";
import { Field, PageHeader, RequireAuth } from "@/components/ui";
import { redeemCode, type RedeemResult } from "@/lib/data";

function Inner() {
  const { user } = useAuth();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState<RedeemResult | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setBusy(true); setError(""); setOk(null);
    try { setOk(await redeemCode(user.uid, code)); setCode(""); }
    catch (err) {
      const m = (err as { code?: string }).code === "permission-denied" ? "This code could not be redeemed (invalid, expired, or already used)." : (err as Error).message;
      setError(m);
    } finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="card mx-auto max-w-md space-y-4 p-5">
      <Field label="Redeem code" hint="Codes unlock the specific course they were created for."><input className="input text-center font-mono uppercase tracking-widest" value={code} onChange={(e) => setCode(e.target.value)} placeholder="CDX-XXXX-XXXX-XXXX" required /></Field>
      {error && <p className="text-sm text-red-300" role="alert">{error}</p>}
      {ok && <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/10 p-3 text-sm text-emerald-200" role="status">Code redeemed! {ok.courseTitle ?? "Course"} is unlocked. <Link className="font-bold underline" href={`/courses/${ok.courseId}`}>Open course</Link></div>}
      <button className="btn btn-primary w-full" disabled={busy}>{busy ? "Checking…" : "Redeem"}</button>
    </form>
  );
}

export default function RedeemPage() {
  return (<><PageHeader title="Redeem code" /><RequireAuth><Inner /></RequireAuth></>);
}
