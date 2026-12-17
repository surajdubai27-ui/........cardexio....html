"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { collection, getCountFromServer, query, where } from "firebase/firestore";
import { PageHeader } from "@/components/ui";
import { getFirebase } from "@/lib/firebase/config";
import { COL, fmtDate, type Purchase } from "@/lib/types";
import { useCollection } from "@/lib/hooks";
import { statusStyle } from "@/lib/access";

export default function AdminDashboard() {
  const [counts, setCounts] = useState<Record<string, number | string>>({});
  const pending = useCollection<Omit<Purchase, "id">>((db) => query(collection(db, COL.purchases), where("status", "==", "pending")), "admin-pending");

  useEffect(() => {
    const { db } = getFirebase();
    const run = async (k: string, q: ReturnType<typeof collection> | ReturnType<typeof query>) => {
      try { const n = (await getCountFromServer(q)).data().count; setCounts((c) => ({ ...c, [k]: n })); } catch { setCounts((c) => ({ ...c, [k]: "—" })); }
    };
    void run("Users", collection(db, COL.users));
    void run("Courses", collection(db, COL.courses));
    void run("Redeem codes", collection(db, COL.redeemCodes));
    void run("Purchases", collection(db, COL.purchases));
  }, []);

  const stats: [string, number | string][] = [...Object.entries(counts), ["Pending purchases", pending.data.length]];
  const quick = [["/admin/courses", "+ New course"], ["/admin/lessons", "+ Add lesson"], ["/admin/uploads", "Upload files"], ["/admin/redeem-codes", "Generate codes"], ["/admin/settings", "Settings"]];
  return (
    <>
      <PageHeader title="Admin dashboard" subtitle="Live data from the shared CARDEXIO Firebase project." />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">{stats.map(([l, v]) => <div key={l} className="card p-4 text-center"><p className="text-2xl font-extrabold violet-text">{v}</p><p className="text-xs text-white/55">{l}</p></div>)}</div>
      <div className="mt-5 flex flex-wrap gap-2">{quick.map(([h, l]) => <Link key={h} href={h} className="btn btn-ghost btn-sm">{l}</Link>)}</div>
      <section className="mt-6">
        <div className="mb-3 flex items-center justify-between"><h2 className="font-bold">Pending purchase requests</h2><Link href="/admin/purchases" className="text-xs font-semibold text-soft">Manage →</Link></div>
        {pending.error ? <p className="text-sm text-red-300">{pending.error}</p> : pending.data.length === 0 ? <p className="text-sm text-white/55">Nothing waiting for review.</p> : (
          <ul className="grid gap-2 md:grid-cols-2">{pending.data.slice(0, 6).map((p) => <li key={p.id} className="card flex items-center justify-between gap-2 p-3 text-sm"><span className="min-w-0 truncate"><b>{p.courseTitle ?? p.tier}</b><br /><span className="text-xs text-white/50">{p.userEmail} · {fmtDate(p.createdAt)}</span></span><span className={`chip ${statusStyle.pending}`}>PENDING</span></li>)}</ul>
        )}
      </section>
    </>
  );
}
