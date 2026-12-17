import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy Policy" };

const S: [string, string][] = [
  ["Information we collect", "Account details you provide (name, email, phone, profile photo), authentication data handled by Firebase Authentication, learning activity (completed lessons, quiz results, certificates), and purchase requests (transaction references)."],
  ["How we use it", "To run your account, unlock the courses you are entitled to, sync progress between the CARDEXIO website and Android app, verify purchases, and provide support."],
  ["Where data is stored", "Data is stored in Google Firebase (Authentication, Cloud Firestore, Cloud Storage) under the same project used by the CARDEXIO Android app."],
  ["Sharing", "We do not sell personal data. Data is processed by Google Firebase as our infrastructure provider and may be seen by CARDEXIO administrators where needed for purchase verification and support."],
  ["Your choices", "You can edit your profile at any time and contact support to request correction or deletion of your account data."],
  ["Security", "Access to courses, purchases and admin tools is enforced by server-side security rules. No system is perfectly secure; please use a strong password."],
  ["Contact", "Use the Contact page for privacy questions."],
];

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-2xl space-y-5">
      <h1 className="text-3xl font-extrabold">Privacy Policy</h1>
      <p className="text-xs text-white/45">Template text — owner should review with legal counsel before public launch.</p>
      {S.map(([h, t]) => <section key={h}><h2 className="mb-1 font-bold text-soft">{h}</h2><p className="text-sm leading-relaxed text-white/75">{t}</p></section>)}
    </article>
  );
}
