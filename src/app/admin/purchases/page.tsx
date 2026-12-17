"use client";
import { useMemo, useState } from "react";
import { collection } from "firebase/firestore";
import { useAuth } from "@/components/AuthProvider";
import { Empty, ErrorBox, PageHeader, Spinner } from "@/components/ui";
import { statusStyle } from "@/lib/access";
import { reviewPurchase } from "@/lib/data";
import { useCollection } from "@/lib/hooks";
import { COL, fmtDate, fmtPrice, tsMillis, type Purchase, type PurchaseStatus } from "@/lib/types";

export default function AdminPurchases() {
  const { user } = useAuth();
  const { data, loading, error } = useCollection<Omit<Purchase, "id">>((db) => collection(db, COL.purchases), "admin-purchases");
  const [filter, setFilter] = useState<PurchaseStatus | "all">("pending");
  const [busyId, setBusyId] = useState("");
  const [err, setErr] = useState("");

  const rows = useMemo(() => (data as Purchase[]).filter((p) => filter === "all" || p.status === filter).sort((a, b) => tsMillis(b.createdAt) - tsMillis(a.createdAt)), [data, filter]);

  const act = async (p: Purchase, d: "verified" | "rejected") => {
    let note = "";
    if (d === "rejected") { const n = prompt("Reason for rejection (shown to the student, optional):"); if (n === null) return; note = n; }
    else if (!confirm(`Confirm that payment ref "${p.transactionRef}" is genuine and unlock "${p.courseTitle ?? p.tier}" for ${p.userEmail}?`)) return;
    setBusyId(p.id); setErr("");
    try { await reviewPurchase(p, d, user!.uid, note); } catch (e) { setErr((e as Error).message); } finally { setBusyId(""); }
  };

  return (
    <>
      <PageHeader title="Purchase management" subtitle="Verify the transaction reference in your payment account BEFORE approving." />
      <div className="mb-4 flex flex-wrap gap-2">{(["pending", "verified", "rejected", "all"] as const).map((s) => <button key={s} onClick={() => setFilter(s)} className={`btn btn-sm ${filter === s ? "btn-primary" : "btn-ghost"}`}>{s}</button>)}</div>
      {err && <p className="mb-3 text-sm text-red-300" role="alert">{err}</p>}
      {error ? <ErrorBox message={error} /> : loading ? <Spinner /> : rows.length === 0 ? <Empty title={`No ${filter} requests`} /> : (
        <ul className="space-y-3">
          {rows.map((p) => (
            <li key={p.id} className="card space-y-2 p-4 text-sm">
              <div className="flex flex-wrap items-start justify-between gap-2"><div><h3 className="font-bold">{p.courseTitle ?? `${p.tier} membership`}</h3><p className="text-xs text-white/55">{p.userName} · {p.userEmail}</p></div><span className={`chip uppercase ${statusStyle[p.status]}`}>{p.status}</span></div>
              <p className="text-white/70">{fmtPrice(p.amount, p.currency)} · {fmtDate(p.createdAt)} · <span className="font-mono">Ref: {p.transactionRef}</span></p>
              {p.note && <p className="text-xs text-white/50">Note: {p.note}</p>}
              {p.status === "pending" && <div className="flex gap-2"><button className="btn btn-primary btn-sm" disabled={busyId === p.id} onClick={() => act(p, "verified")}>✓ Approve & unlock</button><button className="btn btn-danger btn-sm" disabled={busyId === p.id} onClick={() => act(p, "rejected")}>Reject</button></div>}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
