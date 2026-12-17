"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useAuth } from "./AuthProvider";
import { missingFirebaseEnv } from "@/lib/firebase/config";

export function Logo({ size = "md", showTag = true }: { size?: "sm" | "md" | "lg"; showTag?: boolean }) {
  const { settings } = useAuth();
  const px = size === "lg" ? 84 : size === "md" ? 34 : 28;
  return (
    <span className="inline-flex items-center gap-2.5">
      {settings.logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={settings.logoUrl} alt="CARDEXIO" width={px} height={px} className="rounded-lg object-contain" style={{ width: px, height: px }} />
      ) : (
        <svg width={px} height={px} viewBox="0 0 48 48" aria-hidden className={size === "lg" ? "pulse-glow" : ""}>
          <defs>
            <linearGradient id="lg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7628F5" /><stop offset="1" stopColor="#C18AFF" /></linearGradient>
            <linearGradient id="lg2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F8DC8B" /><stop offset="1" stopColor="#C9962B" /></linearGradient>
          </defs>
          <path d="M24 3 43 14v20L24 45 5 34V14z" fill="#0e0a1f" stroke="url(#lg1)" strokeWidth="2.5" />
          <path d="M31 18.5a9 9 0 1 0 0 11" fill="none" stroke="url(#lg2)" strokeWidth="3.4" strokeLinecap="round" />
          <circle cx="24" cy="24" r="2.2" fill="#C18AFF" />
        </svg>
      )}
      <span className="leading-none">
        <span className={`brand-font block violet-text ${size === "lg" ? "text-3xl" : "text-base"}`}>CARDEXIO</span>
        {showTag && <span className={`block gold-text font-semibold tracking-[0.3em] ${size === "lg" ? "mt-2 text-xs" : "mt-1 text-[9px]"}`}>SHADOW HUNTER</span>}
      </span>
    </span>
  );
}

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-sm text-white/60" role="status">
      <div className="spinner" />
      {label && <span>{label}</span>}
    </div>
  );
}

export function SkeletonGrid({ n = 6 }: { n?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: n }, (_, i) => <div key={i} className="skeleton h-64" />)}
    </div>
  );
}

export function Empty({ title, hint, action }: { title: string; hint?: string; action?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center gap-2 px-6 py-12 text-center">
      <div className="text-4xl" aria-hidden>🌑</div>
      <h3 className="text-lg font-semibold">{title}</h3>
      {hint && <p className="max-w-md text-sm text-white/60">{hint}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export function ErrorBox({ message }: { message: string }) {
  const denied = message === "permission-denied";
  return (
    <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-200" role="alert">
      {denied ? "Access denied by Firestore security rules. Sign in, or check that the rules in firestore.rules are published." : message}
    </div>
  );
}

export function PageHeader({ title, subtitle, back, actions }: { title: string; subtitle?: string; back?: boolean; actions?: ReactNode }) {
  const router = useRouter();
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        {back && <button onClick={() => router.back()} className="mb-1 text-xs font-semibold text-soft hover:underline">← Back</button>}
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-white/60">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-white/45">{hint}</span>}
    </label>
  );
}

export function ConfigNotice() {
  const { configured } = useAuth();
  if (configured) return null;
  const missing = missingFirebaseEnv();
  return (
    <div className="m-4 rounded-2xl border border-gold/40 bg-gold/10 p-4 text-sm text-gold" role="alert">
      <p className="font-bold">Firebase is not configured yet</p>
      <p className="mt-1 text-gold/80">
        Add the Firebase Web App values of your existing CARDEXIO Android project as environment variables, then rebuild. Missing:
      </p>
      <ul className="mt-2 list-inside list-disc font-mono text-xs">{missing.map((m) => <li key={m}>{m}</li>)}</ul>
    </div>
  );
}

export function ProgressBar({ value, gold }: { value: number; gold?: boolean }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div className={`h-full rounded-full transition-all duration-500 ${gold ? "bg-gradient-to-r from-gold-deep to-gold" : "bg-gradient-to-r from-royal to-soft"}`} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}

export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, ready, configured } = useAuth();
  if (!configured) return <ConfigNotice />;
  if (!ready) return <Spinner label="Checking session…" />;
  if (!user) {
    return (
      <Empty
        title="Sign in required"
        hint="Log in to your CARDEXIO account to continue."
        action={<Link href={`/login?next=${encodeURIComponent(typeof window !== "undefined" ? window.location.pathname : "/home")}`} className="btn btn-primary">Log in</Link>}
      />
    );
  }
  return <>{children}</>;
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-4" onClick={onClose} role="dialog" aria-modal="true" aria-label={title}>
      <div className="card max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-b-none p-5 sm:rounded-b-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">{title}</h2>
          <button className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}
