"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useAuth } from "@/components/AuthProvider";
import { ConfigNotice, Logo, Spinner } from "@/components/ui";

const NAV = [
  ["/admin", "Dashboard", "▦"], ["/admin/courses", "Courses", "▤"], ["/admin/lessons", "Lessons", "▶"],
  ["/admin/uploads", "Uploads", "⇪"], ["/admin/purchases", "Purchases", "🧾"], ["/admin/redeem-codes", "Redeem codes", "🎟"],
  ["/admin/memberships", "Memberships", "♛"], ["/admin/users", "Users", "☺"], ["/admin/settings", "Settings", "⚙"], ["/admin/updates", "App updates", "⟳"],
] as const;

export default function AdminLayout({ children }: { children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const { user, ready, isAdmin, configured, logout } = useAuth();
  const [menu, setMenu] = useState(false);
  const isLogin = path === "/admin/login";

  useEffect(() => { if (configured && ready && !user && !isLogin) router.replace("/admin/login"); }, [configured, ready, user, isLogin, router]);
  useEffect(() => setMenu(false), [path]);

  if (isLogin) return <>{children}</>;
  if (!configured) return <ConfigNotice />;
  if (!ready || !user) return <Spinner label="Checking admin session…" />;
  if (!isAdmin) {
    return (
      <div className="mx-auto mt-20 max-w-md px-4 text-center">
        <div className="card p-6"><p className="text-4xl">⛔</p><h1 className="mt-2 text-xl font-bold">Not authorised</h1>
          <p className="mt-2 text-sm text-white/60">{user.email} is not an approved admin, or its email is not verified. Admin permissions are also enforced by the database rules.</p>
          <div className="mt-4 flex justify-center gap-2"><Link href="/home" className="btn btn-ghost">Back to site</Link><button className="btn btn-danger" onClick={() => logout()}>Log out</button></div>
        </div>
      </div>
    );
  }

  const links = (
    <nav className="space-y-1" aria-label="Admin">
      {NAV.map(([h, l, i]) => (
        <Link key={h} href={h} className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold ${path === h || (h !== "/admin" && path.startsWith(h)) ? "bg-bright/20 text-soft" : "text-white/65 hover:bg-white/5"}`}><span aria-hidden className="w-5 text-center">{i}</span>{l}</Link>
      ))}
    </nav>
  );

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="hidden border-r border-line bg-ink/80 p-4 lg:block"><div className="mb-6 px-2"><Logo size="sm" /></div>{links}
        <div className="mt-6 space-y-2 border-t border-line pt-4"><Link href="/home" className="btn btn-ghost btn-sm w-full">← View website</Link><button onClick={() => logout()} className="btn btn-danger btn-sm w-full">Log out</button></div></aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-ink/90 px-4 backdrop-blur lg:hidden">
          <Logo size="sm" showTag={false} /><button className="btn btn-ghost btn-sm" onClick={() => setMenu(!menu)} aria-expanded={menu} aria-label="Menu">☰ Menu</button>
        </header>
        {menu && <div className="border-b border-line bg-panel p-3 lg:hidden">{links}<div className="mt-3 flex gap-2"><Link href="/home" className="btn btn-ghost btn-sm flex-1">Website</Link><button onClick={() => logout()} className="btn btn-danger btn-sm flex-1">Log out</button></div></div>}
        <main className="mx-auto max-w-6xl p-4 pb-16 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
