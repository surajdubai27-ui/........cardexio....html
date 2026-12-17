"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { PageHeader, RequireAuth } from "@/components/ui";
import { tierBadgeClass } from "@/lib/access";
import { useMyProgress, useMyPurchases } from "@/lib/queries";

function Inner() {
  const { user, profile, membership, unlocked, logout, isAdmin } = useAuth();
  const router = useRouter();
  const prog = useMyProgress();
  const purchases = useMyPurchases();
  const name = profile?.name || user?.displayName || "Hunter";
  const photo = profile?.photoURL || user?.photoURL;
  const links = [["/profile/edit", "✎ Edit profile"], ["/progress", "◔ My learning"], ["/certificates", "🏆 Certificates"], ["/purchases", `🧾 Purchases (${purchases.data.length})`], ["/redeem", "🎟 Redeem code"], ["/notifications", "🔔 Notifications"], ["/notes", "📝 Notes"], ["/resources", "📄 Resources"], ["/help", "❓ Help & support"]];
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="card glow flex items-center gap-4 p-5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {photo ? <img src={photo} alt="" referrerPolicy="no-referrer" className="h-20 w-20 rounded-full border-2 border-bright object-cover" /> : <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-royal to-bright text-3xl font-extrabold">{name[0]?.toUpperCase()}</div>}
        <div className="min-w-0"><h2 className="truncate text-xl font-extrabold">{name}</h2><p className="truncate text-sm text-white/60">{user?.email}</p><span className={`chip mt-2 ${tierBadgeClass(membership)}`}>{membership}</span></div>
      </div>
      <div className="grid grid-cols-3 gap-3 text-center">
        {[["Courses started", prog.data.length], ["Lessons done", prog.data.reduce((s, p) => s + (p.completedLessons?.length ?? 0), 0)], ["Unlocked", unlocked.size]].map(([l, v]) => <div key={l as string} className="card p-3"><p className="text-xl font-extrabold violet-text">{v}</p><p className="text-[11px] text-white/55">{l}</p></div>)}
      </div>
      {profile?.membershipExpiry ? <p className="text-xs text-white/55">Membership expires {new Date(profile.membershipExpiry).toLocaleDateString()}</p> : null}
      <div className="grid gap-2 sm:grid-cols-2">{links.map(([h, l]) => <Link key={h} href={h} className="btn btn-ghost justify-start">{l}</Link>)}</div>
      {isAdmin && <Link href="/admin" className="btn btn-gold w-full">Open admin panel</Link>}
      <button className="btn btn-danger w-full" onClick={async () => { await logout(); router.replace("/login"); }}>Log out</button>
    </div>
  );
}

export default function ProfilePage() {
  return (<><PageHeader title="Profile" /><RequireAuth><Inner /></RequireAuth></>);
}
