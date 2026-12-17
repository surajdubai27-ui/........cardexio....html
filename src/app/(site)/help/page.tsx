"use client";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { PageHeader } from "@/components/ui";
import { whatsappLink } from "@/lib/media";

const FAQ: [string, string][] = [
  ["Do I need a new account for the website?", "No. Use the same email/password or Google account as the CARDEXIO Android app. Your courses, membership and progress are shared."],
  ["Which courses can I open?", "FREE members open FREE courses. SHADOW PRO opens FREE and SHADOW PRO courses. ROYAL MEMBER opens all tiers. A verified purchase or a valid redeem code unlocks that specific course."],
  ["I paid but my course is locked.", "Submit your transaction reference on the purchase page. Courses unlock only after an admin verifies the payment — check Purchase status for updates."],
  ["Does a WhatsApp message unlock my course?", "No. WhatsApp is for enquiries only. Unlocking happens after admin verification."],
  ["A video will not play.", "Use the “Open externally” button. Only YouTube, Google Drive previews and direct video files can be embedded."],
  ["When do I get my certificate?", "When 100% of a course's lessons are completed."],
  ["Can I install the website as an app?", "Yes — use “Install app” / “Add to Home screen” in your browser. This is a PWA shortcut, not the native Android APK."],
];

export default function HelpPage() {
  const { settings } = useAuth();
  const wa = whatsappLink(settings.whatsapp, "Hello CARDEXIO, I need help.");
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Help & support" subtitle="Answers to common questions." />
      <div className="space-y-2">{FAQ.map(([q, a]) => (
        <details key={q} className="card group p-4"><summary className="cursor-pointer list-none font-semibold marker:hidden">{q}</summary><p className="mt-2 text-sm text-white/70">{a}</p></details>
      ))}</div>
      <div className="card mt-5 flex flex-wrap gap-2 p-4">
        {wa && <a className="btn btn-primary" href={wa} target="_blank" rel="noopener noreferrer">💬 WhatsApp support</a>}
        {settings.supportEmail && <a className="btn btn-ghost" href={`mailto:${settings.supportEmail}`}>✉ {settings.supportEmail}</a>}
        <Link href="/contact" className="btn btn-ghost">Contact page</Link>
      </div>
    </div>
  );
}
