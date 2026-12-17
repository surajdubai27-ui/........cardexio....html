"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useAuth } from "./AuthProvider";
import { ConfigNotice, Logo } from "./ui";

const NAV = [
  { href: "/home", label: "Home", icon: "⌂" },
  { href: "/courses", label: "Courses", icon: "▤" },
  { href: "/progress", label: "Learning", icon: "◔" },
  { href: "/membership", label: "Premium", icon: "♛" },
  { href: "/profile", label: "Profile", icon: "☺" },
];

const FOOTER = [
  ["/help", "Help"], ["/contact", "Contact"], ["/privacy", "Privacy"], ["/terms", "Terms"], ["/redeem", "Redeem"],
] as const;

export function SiteShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const { user, isAdmin, settings } = useAuth();
  const active = (h: string) => path === h || path.startsWith(h + "/");
  const immersive = path.startsWith("/learn/");

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="no-print sticky top-0 z-40 border-b border-line/80 bg-ink/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4">
          <Link href="/home" aria-label="CARDEXIO home"><Logo size="sm" /></Link>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${active(n.href) ? "bg-bright/20 text-soft" : "text-white/70 hover:text-white"}`}>{n.label}</Link>
            ))}
            <Link href="/search" className="rounded-lg px-3 py-2 text-sm font-semibold text-white/70 hover:text-white">Search</Link>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/search" className="btn btn-ghost btn-sm md:hidden" aria-label="Search">🔍</Link>
            {user && <Link href="/notifications" className="btn btn-ghost btn-sm" aria-label="Notifications">🔔</Link>}
            {isAdmin && <Link href="/admin" className="btn btn-gold btn-sm">Admin</Link>}
            {!user && <Link href="/login" className="btn btn-primary btn-sm">Log in</Link>}
          </div>
        </div>
      </header>

      <ConfigNotice />
      <main className={`mx-auto w-full max-w-7xl flex-1 px-4 py-5 pb md:pb-10 ${immersive ? "md:py-6" : ""}`}>{children}</main>

      <footer className="no-print hidden border-t border-line/80 py-6 text-center text-xs text-white/50 md:block">
        <div className="mb-2 flex justify-center gap-5">
          {FOOTER.map(([h, l]) => <Link key={h} href={h} className="hover:text-soft">{l}</Link>)}
        </div>
        © {new Date().getFullYear()} {settings.siteName ?? "CARDEXIO"} — Shadow Hunter{settings.appVersion ? ` · v${settings.appVersion}` : ""}
      </footer>

      <nav className="no-print safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ink/95 backdrop-blur-md md:hidden" aria-label="Bottom navigation">
        <ul className="mx-auto grid max-w-lg grid-cols-5">
          {NAV.map((n) => (
            <li key={n.href}>
              <Link href={n.href} className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${active(n.href) ? "text-soft" : "text-white/50"}`}>
                <span className={`text-lg leading-none ${active(n.href) ? "drop-shadow-[0_0_8px_#963CFF]" : ""}`} aria-hidden>{n.icon}</span>
                {n.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
