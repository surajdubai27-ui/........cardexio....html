"use client";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { PageHeader } from "@/components/ui";
import { Uploader } from "@/components/Uploader";
import { saveSettingsDoc } from "@/lib/data";
import { arrayUnion, arrayRemove, doc, setDoc } from "firebase/firestore";
import { getFirebase } from "@/lib/firebase/config";
import { COL } from "@/lib/types";

export default function AdminUploads() {
  const { settings } = useAuth();
  const [log, setLog] = useState<{ name: string; url: string }[]>([]);
  const record = (name: string, url: string) => setLog((l) => [{ name, url }, ...l]);
  const banners = settings.banners ?? [];

  return (
    <>
      <PageHeader title="Upload management" subtitle="Files are validated (type + size), previewed, uploaded to Firebase Storage with progress, and return a public URL." />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card space-y-3 p-4"><h2 className="font-bold">General image</h2><Uploader kind="image" folder="images" label="Image" onDone={(u, _p, f) => record(f.name, u)} /></div>
        <div className="card space-y-3 p-4"><h2 className="font-bold">Course thumbnail</h2><Uploader kind="image" folder="thumbnails" label="Thumbnail" onDone={(u, _p, f) => record(f.name, u)} /><p className="text-xs text-white/45">Paste the URL into a course (Admin → Courses), or upload directly from the course form.</p></div>
        <div className="card space-y-3 p-4"><h2 className="font-bold">Home banner</h2>
          <Uploader kind="image" folder="banners" label="Banner (added to the home page carousel)" onDone={async (u, _p, f) => { record(f.name, u); await setDoc(doc(getFirebase().db, COL.settings, "site"), { banners: arrayUnion(u) }, { merge: true }); }} />
          {banners.length > 0 && <ul className="space-y-2">{banners.map((b) => (
            <li key={b} className="flex items-center gap-2">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={b} alt="" className="h-12 w-20 rounded object-cover" loading="lazy" /><span className="min-w-0 flex-1 truncate text-xs text-white/50">{b}</span><button className="btn btn-danger btn-sm" onClick={() => confirm("Remove this banner from the home page?") && setDoc(doc(getFirebase().db, COL.settings, "site"), { banners: arrayRemove(b) }, { merge: true })}>Remove</button></li>
          ))}</ul>}
        </div>
        <div className="card space-y-3 p-4"><h2 className="font-bold">Website logo</h2><Uploader kind="image" folder="branding" label="Logo" current={settings.logoUrl} onDone={async (u, _p, f) => { record(f.name, u); await saveSettingsDoc("site", { logoUrl: u }); }} /></div>
        <div className="card space-y-3 p-4 lg:col-span-2"><h2 className="font-bold">PDF resource</h2><Uploader kind="pdf" folder="resources/library" label="PDF" onDone={(u, _p, f) => record(f.name, u)} /><p className="text-xs text-white/45">Copy the URL into a lesson&apos;s resources (Admin → Lessons), or upload directly in the lesson editor.</p></div>
      </div>
      {log.length > 0 && (
        <section className="card mt-5 p-4"><h2 className="mb-2 font-bold">Uploaded this session</h2>
          <ul className="space-y-2 text-sm">{log.map((l, i) => <li key={i} className="flex flex-wrap items-center gap-2"><span className="font-semibold">{l.name}</span><input readOnly className="input !min-h-9 flex-1 text-xs" value={l.url} onFocus={(e) => e.target.select()} /><button className="btn btn-ghost btn-sm" onClick={() => navigator.clipboard.writeText(l.url)}>Copy</button></li>)}</ul>
        </section>
      )}
    </>
  );
}
