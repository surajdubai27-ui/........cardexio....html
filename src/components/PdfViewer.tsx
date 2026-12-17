"use client";
import { useState } from "react";
import { pdfEmbedUrl } from "@/lib/media";
import type { Resource } from "@/lib/types";

export function ResourceList({ resources }: { resources: Resource[] }) {
  const [open, setOpen] = useState<Resource | null>(null);
  if (!resources.length) return <p className="text-sm text-white/55">No resources for this lesson.</p>;
  const isPdf = (r: Resource) => r.type === "pdf" || /\.pdf(\?|$)/i.test(r.url) || r.url.includes("drive.google.com");
  return (
    <div className="space-y-3">
      <ul className="grid gap-2">
        {resources.map((r, i) => (
          <li key={i} className="card flex flex-wrap items-center justify-between gap-2 p-3">
            <span className="flex min-w-0 items-center gap-2 text-sm font-semibold"><span aria-hidden>{isPdf(r) ? "📄" : r.type === "image" ? "🖼️" : "🔗"}</span><span className="truncate">{r.title}</span></span>
            <span className="flex gap-2">
              {isPdf(r) && <button className="btn btn-ghost btn-sm" onClick={() => setOpen(open?.url === r.url ? null : r)}>{open?.url === r.url ? "Close" : "View"}</button>}
              <a className="btn btn-primary btn-sm" href={r.url} target="_blank" rel="noopener noreferrer">Open ↗</a>
            </span>
          </li>
        ))}
      </ul>
      {open && (
        <div className="overflow-hidden rounded-xl border border-line bg-white">
          <iframe src={pdfEmbedUrl(open.url)} title={open.title} className="h-[70dvh] w-full" loading="lazy" />
          <p className="bg-panel2 p-2 text-center text-xs text-white/55">If the preview is blank on your phone, use “Open ↗”.</p>
        </div>
      )}
    </div>
  );
}
