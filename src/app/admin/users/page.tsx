"use client";
import { useMemo, useState } from "react";
import { collection, limit, query } from "firebase/firestore";
import { Empty, ErrorBox, PageHeader, Spinner } from "@/components/ui";
import { tierBadgeClass } from "@/lib/access";
import { grantCourse, revokeCourse, setUserMembership } from "@/lib/data";
import { useCollection } from "@/lib/hooks";
import { useCourses } from "@/lib/queries";
import { COL, TIERS, type Tier, type UserProfile } from "@/lib/types";

function Unlocks({ uid }: { uid: string }) {
  const { data: courses } = useCourses(true);
  const un = useCollection<{ courseId: string; source?: string }>((db) => collection(db, COL.users, uid, COL.unlocked), `un:${uid}`);
  const [pick, setPick] = useState("");
  return (
    <div className="mt-3 space-y-2 border-t border-line pt-3 text-xs">
      <p className="font-semibold text-soft">Unlocked courses</p>
      {un.data.length === 0 ? <p className="text-white/45">None</p> : <ul className="space-y-1">{un.data.map((u) => <li key={u.id} className="flex items-center justify-between gap-2"><span className="truncate">{courses.find((c) => c.id === u.id)?.title ?? u.id} <span className="text-white/40">({u.source})</span></span><button className="text-red-300 underline" onClick={() => confirm("Revoke access to this course?") && revokeCourse(uid, u.id)}>revoke</button></li>)}</ul>}
      <div className="flex gap-2"><select className="input !min-h-9 text-sm" value={pick} onChange={(e) => setPick(e.target.value)}><option value="">Grant course…</option>{courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select><button className="btn btn-primary btn-sm" disabled={!pick} onClick={() => { void grantCourse(uid, pick); setPick(""); }}>Grant</button></div>
    </div>
  );
}

export default function AdminUsers() {
  const { data, loading, error } = useCollection<Omit<UserProfile, "id">>((db) => query(collection(db, COL.users), limit(300)), "admin-users");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState("");
  const rows = useMemo(() => (data as UserProfile[]).filter((u) => `${u.name ?? ""} ${u.email ?? ""}`.toLowerCase().includes(q.toLowerCase())), [data, q]);
  return (
    <>
      <PageHeader title="User management" subtitle={`Showing up to 300 users. Passwords are never visible.`} />
      <input className="input mb-4 sm:max-w-md" type="search" placeholder="Search name or email…" value={q} onChange={(e) => setQ(e.target.value)} />
      {error ? <ErrorBox message={error} /> : loading ? <Spinner /> : rows.length === 0 ? <Empty title="No users found" /> : (
        <ul className="grid gap-3 md:grid-cols-2">
          {rows.map((u) => (
            <li key={u.id} className="card p-3 text-sm">
              <div className="flex items-center justify-between gap-2"><div className="min-w-0"><b className="block truncate">{u.name || "—"}</b><span className="block truncate text-xs text-white/50">{u.email}</span></div><span className={`chip ${tierBadgeClass((u.membership as Tier) ?? "FREE")}`}>{u.membership ?? "FREE"}</span></div>
              <div className="mt-2 flex gap-2"><select className="input !min-h-9 text-sm" value={(u.membership as Tier) ?? "FREE"} onChange={(e) => confirm(`Set ${u.email} to ${e.target.value}?`) && setUserMembership(u.id, e.target.value as Tier)}>{TIERS.map((t) => <option key={t}>{t}</option>)}</select><button className="btn btn-ghost btn-sm" onClick={() => setOpen(open === u.id ? "" : u.id)}>{open === u.id ? "Hide" : "Access"}</button></div>
              {open === u.id && <Unlocks uid={u.id} />}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
