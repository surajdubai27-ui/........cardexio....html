"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/components/AuthProvider";
import { Empty, Field, PageHeader, RequireAuth, Spinner } from "@/components/ui";
import { submitPurchaseRequest } from "@/lib/data";
import { whatsappLink } from "@/lib/media";
import { useCourse, useMyPurchases } from "@/lib/queries";
import { fmtPrice, type Tier } from "@/lib/types";

const SLUGS: Record<string, Tier> = { "shadow-pro": "SHADOW PRO", "royal-member": "ROYAL MEMBER" };

function Inner() {
  const { target } = useParams<{ target: string }>();
  const tier = SLUGS[target];
  const router = useRouter();
  const { user, profile, settings } = useAuth();
  const course = useCourse(tier ? undefined : target);
  const mine = useMyPurchases();
  const [ref, setRef] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!tier && course.loading) return <Spinner />;
  if (!tier && !course.data) return <Empty title="Item not found" action={<Link href="/courses" className="btn btn-primary">Browse courses</Link>} />;

  const title = tier ?? course.data!.title;
  const price = tier ? (tier === "SHADOW PRO" ? settings.membershipPrices?.shadowPro : settings.membershipPrices?.royalMember) : course.data!.price;
  const currency = tier ? settings.currency : course.data!.currency ?? settings.currency;
  const pending = mine.data.find((p) => p.status === "pending" && (tier ? p.tier === tier : p.courseId === target));
  const wa = whatsappLink(settings.whatsapp, `Hello CARDEXIO, I want to buy "${title}". My account email: ${user?.email}`);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (ref.trim().length < 4) return setError("Enter the transaction reference you received after paying.");
    setBusy(true); setError("");
    try {
      await submitPurchaseRequest({ uid: user.uid, email: user.email ?? "", name: profile?.name ?? user.displayName ?? "", type: tier ? "membership" : "course", course: course.data ?? undefined, tier, amount: price ?? null, currency, transactionRef: ref, note });
      router.replace("/purchases");
    } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  };

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <div className="card p-5">
        <span className="chip border-gold/40 text-gold">PURCHASE</span>
        <h2 className="mt-2 text-xl font-extrabold">{title}</h2>
        <p className="text-lg font-bold gold-text">{fmtPrice(price, currency)}</p>
      </div>
      <div className="card space-y-3 p-5 text-sm text-white/75">
        <h3 className="font-bold text-white">How to purchase</h3>
        {settings.purchaseInstructions ? <p className="prose-notes">{settings.purchaseInstructions}</p> : <p>Contact CARDEXIO support to receive the current payment instructions. They are set by the admin and are not shown until configured.</p>}
        <ol className="list-inside list-decimal space-y-1 text-white/65">
          <li>Enquire (optional) and follow the payment instructions.</li>
          <li>Submit your transaction reference below.</li>
          <li>Status stays <b>Pending</b> until an admin verifies the payment.</li>
          <li>After verification the item unlocks automatically.</li>
        </ol>
        <p className="rounded-lg bg-gold/10 p-2 text-xs text-gold">A WhatsApp enquiry is not payment confirmation. Nothing unlocks until verification.</p>
        {wa ? <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">💬 Enquire on WhatsApp</a> : <p className="text-xs text-white/45">WhatsApp number not configured yet.</p>}
      </div>
      {pending ? (
        <div className="card p-5 text-sm"><p className="font-bold text-gold">You already have a pending request for this item.</p><Link href="/purchases" className="btn btn-primary mt-3">View status</Link></div>
      ) : (
        <form onSubmit={submit} className="card space-y-4 p-5">
          <h3 className="font-bold">Submit purchase request</h3>
          <Field label="Transaction reference"><input className="input" required value={ref} onChange={(e) => setRef(e.target.value)} placeholder="e.g. payment ID / receipt number" /></Field>
          <Field label="Note (optional)"><textarea className="input" value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} /></Field>
          {error && <p className="text-sm text-red-300" role="alert">{error}</p>}
          <button className="btn btn-primary w-full" disabled={busy}>{busy ? "Submitting…" : "Submit request"}</button>
        </form>
      )}
    </div>
  );
}

export default function PurchasePage() {
  return (<><PageHeader title="Purchase" back /><RequireAuth><Inner /></RequireAuth></>);
}
