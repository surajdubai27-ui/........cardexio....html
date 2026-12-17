"use client";
import Link from "next/link";
import { Empty, ErrorBox, PageHeader, RequireAuth, Spinner } from "@/components/ui";
import { statusStyle } from "@/lib/access";
import { useMyPurchases } from "@/lib/queries";
import { fmtDate, fmtPrice } from "@/lib/types";


function Inner() {
  const { data, loading, error } = useMyPurchases();
  if (loading) return <Spinner />;
  if (error) return <ErrorBox message={error} />;
  if (!data.length) return <Empty title="No purchases yet" hint="Your purchase requests and their verification status appear here in real time." action={<Link href="/membership" className="btn btn-primary">View membership</Link>} />;
  return (
    <ul className="grid gap-3 md:grid-cols-2">
      {data.map((p) => (
        <li key={p.id} className="card space-y-2 p-4 text-sm">
          <div className="flex items-start justify-between gap-2"><h3 className="font-bold">{p.courseTitle ?? p.tier}</h3><span className={`chip uppercase ${statusStyle[p.status]}`}>{p.status}</span></div>
          <p className="text-white/55">{fmtPrice(p.amount, p.currency)} · {fmtDate(p.createdAt)}</p>
          <p className="font-mono text-xs text-white/50">Ref: {p.transactionRef}</p>
          {p.status === "pending" && <p className="text-xs text-white/50">Awaiting admin verification. Nothing is unlocked until verified.</p>}
          {p.status === "rejected" && p.reviewNote && <p className="text-xs text-red-300">{p.reviewNote}</p>}
          {p.status === "verified" && p.courseId && <Link href={`/courses/${p.courseId}`} className="btn btn-primary btn-sm">Open course</Link>}
        </li>
      ))}
    </ul>
  );
}

export default function PurchasesPage() {
  return (<><PageHeader title="Purchase status" subtitle="Pending, verified and rejected requests." /><RequireAuth><Inner /></RequireAuth></>);
}
