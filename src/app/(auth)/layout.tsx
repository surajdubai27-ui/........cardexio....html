"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { ConfigNotice, Logo } from "@/components/ui";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-4 py-10">
      <Link href="/home" className="mb-6" aria-label="CARDEXIO home"><Logo size="md" /></Link>
      <div className="w-full max-w-md">
        <ConfigNotice />
        <div className="card fade-up glow p-6">{children}</div>
        <p className="mt-5 text-center text-xs text-white/45">
          <Link href="/privacy" className="hover:text-soft">Privacy</Link> · <Link href="/terms" className="hover:text-soft">Terms</Link> · <Link href="/help" className="hover:text-soft">Help</Link>
        </p>
      </div>
    </div>
  );
}
