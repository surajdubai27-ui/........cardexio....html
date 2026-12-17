"use client";
import { useState, type FormEvent } from "react";
import { collection, doc, updateDoc } from "firebase/firestore";
import { Empty, ErrorBox, Field, PageHeader, Spinner } from "@/components/ui";
import { createRedeemCode, generateCode } from "@/lib/data";
import { getFirebase } from "@/lib/firebase/config";
import { useCollection } from "@/lib/hooks";
import { useCourses } from "@/lib/queries";
import { COL, fmtDate, tsMillis, type RedeemCode } from "@/lib/types";

export default function AdminCodes() {
  const { data: courses } = useCourses(true);
  const { data: codes, loading, error } = useCollection<Omit<RedeemCode, "id">>((db) => collection(db, COL.redeemCodes), "admin-codes");
  const [courseId, setCourseId] = useState("");
  const [count, setCount] = useState(1);
  const [expiry, setExpiry] = useState("");
  const [single, setSingle] = useState(true);
  const [maxUses, setMaxUses] = useState(10);
  const [custom, setCustom] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const course = courses.find((c) => c.id === courseId);
    if (!course) return setErr("Choose a course.");
    setBusy(true); setErr(""); setMsg("");
    try {
      const expiresAt = expiry ? new Date(expiry + "T23:59:59").getTime() : null;
      const made: string[] = [];
      const n = custom.trim() ? 1 : Math.min(Math.max(count, 1), 50);
      for (let i = 0; i < n; i++) {
        const code = custom.trim() ? custom.trim().toUpperCase() : generateCode();
        if (!/^[A-Z0-9-]{4,40}$/.test(code)) throw new Error("Custom code: 4–40 letters, numbers or dashes.");
        await createRedeemCode({ code, course, expiresAt, singleUse: single, maxUses });
        made.push(code);
      }
      setMsg(`Created: ${made.join(", ")}`); setCustom("");
    } catch (x) { setErr((x as Error).message); } finally { setBusy(false); }
  };

  const sorted = [...(codes as RedeemCode[])].sort((a, b) => tsMillis(b.createdAt as never) - tsMillis(a.createdAt as never));
  return (
    <>
      <PageHeader title="Redeem codes" subtitle="Codes unlock one course. Redemption is atomic and double-redemption is blocked by the rules." />
      <form onSubmit={submit} className="card mb-6 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3">
        <Field label="Course"><select className="input" required value={courseId} onChange={(e) => setCourseId(e.target.value)}><option value="">Select…</option>{courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select></Field>
        <Field label="Quantity (max 50)"><input className="input" type="number" min={1} max={50} value={count} onChange={(e) => setCount(Number(e.target.value))} disabled={!!custom} /></Field>
        <Field label="Expiry date (optional)"><input className="input" type="date" value={expiry} onChange={(e) => setExpiry(e.target.value)} /></Field>
        <Field label="Custom code (optional)"><input className="input uppercase" value={custom} onChange={(e) => setCustom(e.target.value)} /></Field>
        <label className="flex items-center gap-2 self-end pb-3 text-sm"><input type="checkbox" className="h-5 w-5" checked={single} onChange={(e) => setSingle(e.target.checked)} /> Single-use</label>
        {!single && <Field label="Max redemptions"><input className="input" type="number" min={2} value={maxUses} onChange={(e) => setMaxUses(Number(e.target.value))} /></Field>}
        <div className="sm:col-span-2 lg:col-span-3">
          {err && <p className="mb-2 text-sm text-red-300" role="alert">{err}</p>}{msg && <p className="mb-2 break-all text-sm text-emerald-300" role="status">{msg}</p>}
          <button className="btn btn-primary" disabled={busy}>{busy ? "Generating…" : "Generate code(s)"}</button>
        </div>
      </form>
      {error ? <ErrorBox message={error} /> : loading ? <Spinner /> : sorted.length === 0 ? <Empty title="No codes yet" /> : (
        <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-left text-sm"><thead className="text-xs uppercase text-white/45"><tr><th className="p-2">Code</th><th>Course</th><th>Used</th><th>Expires</th><th>Status</th><th /></tr></thead>
          <tbody>{sorted.map((c) => {
            const expired = !!c.expiresAt && c.expiresAt < Date.now();
            return (<tr key={c.id} className="border-t border-line"><td className="p-2 font-mono text-xs">{c.code}</td><td className="max-w-48 truncate">{c.courseTitle}</td><td>{c.usedCount ?? 0}/{c.singleUse ? 1 : c.maxUses}</td><td>{c.expiresAt ? fmtDate({ seconds: c.expiresAt / 1000 }) : "Never"}</td>
              <td className={!c.active || expired ? "text-red-300" : "text-emerald-300"}>{!c.active ? "Disabled" : expired ? "Expired" : "Active"}</td>
              <td><button className="btn btn-ghost btn-sm" onClick={() => updateDoc(doc(getFirebase().db, COL.redeemCodes, c.id), { active: !c.active })}>{c.active ? "Disable" : "Enable"}</button></td></tr>);
          })}</tbody></table></div>
      )}
    </>
  );
}
