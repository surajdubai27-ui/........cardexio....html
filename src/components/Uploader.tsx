"use client";
import { useEffect, useRef, useState } from "react";
import { uploadFile, uploadHint, validateFile, type UploadKind } from "@/lib/upload";

interface Props {
  kind: UploadKind;
  folder: string;
  label: string;
  current?: string;
  onDone: (url: string, path: string, file: File) => void | Promise<void>;
}

/** File picker with validation, local preview, progress bar and error handling. */
export function Uploader({ kind, folder, label, current, onDone }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [pct, setPct] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  useEffect(() => {
    if (!file || kind !== "image") return setPreview("");
    const u = URL.createObjectURL(file);
    setPreview(u);
    return () => URL.revokeObjectURL(u);
  }, [file, kind]);

  const pick = (f: File | null) => {
    setDone(""); setError(""); setPct(0);
    if (!f) return setFile(null);
    const m = validateFile(f, kind);
    if (m) { setError(m); setFile(null); if (input.current) input.current.value = ""; return; }
    setFile(f);
  };

  const start = async () => {
    if (!file) return;
    setBusy(true); setError(""); setPct(0);
    try {
      const r = await uploadFile(file, kind, folder, setPct);
      await onDone(r.url, r.path, file);
      setDone(r.url); setFile(null);
      if (input.current) input.current.value = "";
    } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  };

  const shown = preview || (kind === "image" ? current : "");
  return (
    <div className="space-y-2 rounded-xl border border-dashed border-line p-3">
      <span className="label">{label}</span>
      <div className="flex flex-wrap items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {shown && <img src={shown} alt="Preview" className="h-20 w-32 rounded-lg border border-line object-cover" />}
        {kind === "pdf" && file && <span className="text-sm">📄 {file.name} ({(file.size / 1048576).toFixed(1)} MB)</span>}
        <input ref={input} type="file" className="text-sm" accept={kind === "image" ? "image/jpeg,image/png,image/webp" : "application/pdf"} onChange={(e) => pick(e.target.files?.[0] ?? null)} disabled={busy} />
      </div>
      <p className="text-[11px] text-white/45">{uploadHint(kind)}</p>
      {busy && <div className="h-2 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuenow={pct}><div className="h-full bg-gradient-to-r from-royal to-soft transition-all" style={{ width: `${pct}%` }} /></div>}
      {file && !busy && <button type="button" className="btn btn-primary btn-sm" onClick={start}>Upload {kind === "image" ? "image" : "PDF"}</button>}
      {busy && <span className="text-xs text-soft">Uploading… {pct}%</span>}
      {error && <p className="text-xs text-red-300" role="alert">{error} {file && <button type="button" className="underline" onClick={start}>Retry</button>}</p>}
      {done && <p className="break-all text-xs text-emerald-300" role="status">Uploaded ✓ {done}</p>}
    </div>
  );
}
