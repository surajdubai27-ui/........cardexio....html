"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { collection, limit, query } from "firebase/firestore";
import { PageHeader } from "@/components/ui";
import { setUserMembership } from "@/lib/data";
import { useCollection } from "@/lib/hooks";
import { COL, TIERS, type Tier, type UserProfile } from "@/lib/types";
import { normalizeTier, tierBadgeClass } from "@/lib/access";

export default function AdminMemberships() {
  const { data } = useCollection<Omit<UserProfile, "id">>((db) => query(collection(db, COL.users), limit(1000)), "admin-members");
  const users = data as UserProfile[];
  const [email, setEmail] = useState("");
  const [tier, setTier] = useState<Tier>("SHADOW PRO");
  const [expiry, setExpiry] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault(); setMsg(""); setErr("");
    const u = users.find((x) => x.email?.toLowerCase() === email.trim().toLowerCase());
    if (!u) return setErr("No user with this email (they must have signed up first).");
    if (!confirm(`Set ${u.email} to ${tier}?`)) return;
    try { await setUserMembership(u.id, tier, expiry ? new Date(expiry + "T23:59:59").getTime() : null); setMsg(`${u.email} is now ${tier}.`); } catch (x) { setErr((x as Error).message); }
  };

  const members = users.filter((u) => normalizeTier(u.membership) !== "FREE");
  return (
    <>
      <PageHeader title="Membership management" subtitle="FREE · SHADOW PRO · ROYAL MEMBER. Prices are edited in Settings." actions={<Link href="/admin/settings" className="btn btn-ghost btn-sm">Edit prices</Link>} />
      <div className="mb-5 grid grid-cols-3 gap-3">{TIERS.map((t) => <div key={t} className="card p-4 text-center"><p className="text-2xl font-extrabold violet-text">{users.filter((u) => normalizeTier(u.membership) === t).length}</p><p className="text-xs text-white/55">{t}</p></div>)}</div>
      <form onSubmit={submit} className="card mb-6 grid gap-3 p-4 sm:grid-cols-4">
        <input className="input sm:col-span-2" type="email" placeholder="User email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <select className="input" value={tier} onChange={(e) => setTier(e.target.value as Tier)}>{TIERS.map((t) => <option key={t}>{t}</option>)}</select>
        <input className="input" type="date" value={expiry} onChange={(e) => setExpiry(e.target.value)} aria-label="Expiry date (optional)" />
        <div className="sm:col-span-4">{msg && <p className="mb-2 text-sm text-emerald-300">{msg}</p>}{err && <p className="mb-2 text-sm text-red-300" role="alert">{err}</p>}<button className="btn btn-primary">Update membership</button></div>
      </form>
      <h2 className="mb-2 font-bold">Paid members ({members.length})</h2>
      <ul className="grid gap-2 md:grid-cols-2">{members.map((u) => <li key={u.id} className="card flex items-center justify-between gap-2 p-3 text-sm"><span className="min-w-0 truncate">{u.email}{u.membershipExpiry ? <span className="block text-xs text-white/45">expires {new Date(u.membershipExpiry).toLocaleDateString()}</span> : null}</span><span className={`chip ${tierBadgeClass(normalizeTier(u.membership))}`}>{normalizeTier(u.membership)}</span></li>)}</ul>
    </>
  );
}
