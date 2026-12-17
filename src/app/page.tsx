"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Logo } from "@/components/ui";

export default function Splash() {
  const router = useRouter();
  useEffect(() => {
    const t = setTimeout(() => router.replace("/home"), 2200);
    return () => clearTimeout(t);
  }, [router]);

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-6 text-center">
      <div aria-hidden className="absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-royal/25 blur-[110px]" />
      <div className="fade-up relative">
        <Logo size="lg" />
      </div>
      <p className="fade-up relative mt-8 max-w-xs text-sm text-white/60" style={{ animationDelay: "0.4s" }}>
        Hunt knowledge in the shadows. Learn on the web and on the CARDEXIO app — one account, one progress.
      </p>
      <div className="relative mt-10 h-1 w-44 overflow-hidden rounded-full bg-white/10">
        <div className="h-full w-full rounded-full bg-gradient-to-r from-royal to-gold" style={{ animation: "fadeUp 2.2s ease-out both" }} />
      </div>
      <Link href="/home" className="btn btn-ghost btn-sm relative mt-8">Enter now</Link>
    </main>
  );
}
