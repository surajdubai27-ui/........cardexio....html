import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms & Conditions" };

const S: [string, string][] = [
  ["Accounts", "You are responsible for your account and password. One account may not be shared or resold."],
  ["Course access", "Access follows your membership tier (FREE, SHADOW PRO, ROYAL MEMBER), verified individual purchases, or valid redeem codes. Access is granted only after verification and may be revoked for fraud or misuse."],
  ["Purchases", "Purchase requests stay Pending until verified by an administrator. An enquiry (including via WhatsApp) is not a payment confirmation. Prices and instructions are those shown by CARDEXIO at the time of purchase."],
  ["Content", "All courses, videos, notes and PDFs are owned by CARDEXIO or its licensors. Do not copy, redistribute or publicly share paid content."],
  ["Redeem codes", "Codes are tied to a specific course, may expire, and may be limited to a single use. Codes cannot be exchanged for cash."],
  ["Availability", "We aim for reliable service but do not guarantee uninterrupted access. External video hosts may change or remove content."],
  ["Changes", "We may update these terms; continued use means acceptance."],
];

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-2xl space-y-5">
      <h1 className="text-3xl font-extrabold">Terms &amp; Conditions</h1>
      <p className="text-xs text-white/45">Template text — owner should review with legal counsel before public launch.</p>
      {S.map(([h, t]) => <section key={h}><h2 className="mb-1 font-bold text-soft">{h}</h2><p className="text-sm leading-relaxed text-white/75">{t}</p></section>)}
    </article>
  );
}
