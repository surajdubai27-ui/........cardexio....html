"use client";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { PageHeader } from "@/components/ui";
import { tierBadgeClass } from "@/lib/access";
import { whatsappLink } from "@/lib/media";
import { fmtPrice, type Tier } from "@/lib/types";

export default function MembershipPage() {
  const { membership, settings, user } = useAuth();
  const p = settings.membershipPrices ?? {};
  const plans: { tier: Tier; slug: string; price: number | null | undefined; perks: string[] }[] = [
    { tier: "FREE", slug: "", price: 0, perks: ["Access to all FREE courses", "Progress & certificates", "Redeem codes for individual courses"] },
    { tier: "SHADOW PRO", slug: "shadow-pro", price: p.shadowPro, perks: ["Access to FREE courses", "Access to SHADOW PRO courses", "Everything in FREE"] },
    { tier: "ROYAL MEMBER", slug: "royal-member", price: p.royalMember, perks: ["Access to ALL membership tiers", "FREE + SHADOW PRO + ROYAL courses", "Everything in SHADOW PRO"] },
  ];
  const wa = whatsappLink(settings.whatsapp, "Hello CARDEXIO, I have a question about membership.");
  return (
    <>
      <PageHeader title="Premium membership" subtitle="Your tier unlocks courses by access level. Individual courses can also be bought or redeemed." />
      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((pl) => {
          const current = pl.tier === membership;
          return (
            <div key={pl.tier} className={`card flex flex-col p-5 ${pl.tier === "ROYAL MEMBER" ? "border-gold/50" : pl.tier === "SHADOW PRO" ? "border-bright/60 glow" : ""}`}>
              <span className={`chip self-start ${tierBadgeClass(pl.tier)}`}>{pl.tier === "ROYAL MEMBER" ? "♛ " : ""}{pl.tier}</span>
              <p className={`mt-4 text-2xl font-extrabold ${pl.tier === "ROYAL MEMBER" ? "gold-text" : "violet-text"}`}>{pl.tier === "FREE" ? "Free" : fmtPrice(pl.price, settings.currency)}</p>
              <ul className="my-4 flex-1 space-y-2 text-sm text-white/75">{pl.perks.map((x) => <li key={x} className="flex gap-2"><span className="text-gold">✦</span>{x}</li>)}</ul>
              {current ? <span className="btn btn-ghost pointer-events-none">Current plan</span> : pl.slug ? (
                <Link href={user ? `/purchase/${pl.slug}` : `/login?next=/purchase/${pl.slug}`} className={`btn ${pl.tier === "ROYAL MEMBER" ? "btn-gold" : "btn-primary"}`}>Request {pl.tier}</Link>
              ) : null}
            </div>
          );
        })}
      </div>
      <div className="card mt-5 flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
        <p className="text-white/70">Membership is activated only after an admin verifies your purchase. A WhatsApp enquiry is not a payment confirmation.</p>
        <div className="flex gap-2">{wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">💬 WhatsApp enquiry</a>}<Link href="/redeem" className="btn btn-ghost btn-sm">Redeem code</Link></div>
      </div>
    </>
  );
}
