"use client";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/components/AuthProvider";
import { Field, PageHeader } from "@/components/ui";
import { saveSettingsDoc } from "@/lib/data";

export default function AdminUpdates() {
  const { appUpdate } = useAuth();
  const [f, setF] = useState({ latestVersion: "", minVersion: "", downloadUrl: "", notes: "", forceUpdate: false });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  useEffect(() => setF({ latestVersion: appUpdate.latestVersion ?? "", minVersion: appUpdate.minVersion ?? "", downloadUrl: appUpdate.downloadUrl ?? "", notes: appUpdate.notes ?? "", forceUpdate: !!appUpdate.forceUpdate }), [appUpdate]);

  const save = async (e: FormEvent) => {
    e.preventDefault(); setMsg(""); setErr("");
    if (f.downloadUrl && !/^https:\/\//.test(f.downloadUrl)) return setErr("Download URL must start with https://");
    try { await saveSettingsDoc("appUpdate", f); setMsg("Update information saved."); } catch (x) { setErr((x as Error).message); }
  };
  return (
    <>
      <PageHeader title="App update management" subtitle="Stored in settings/appUpdate. The Android app can read it to prompt users to update — wiring that read into the app is done on the Android side." />
      <form onSubmit={save} className="card grid gap-4 p-5 md:grid-cols-2">
        <Field label="Latest version"><input className="input" value={f.latestVersion} onChange={(e) => setF({ ...f, latestVersion: e.target.value })} placeholder="e.g. 1.4.0" /></Field>
        <Field label="Minimum supported version"><input className="input" value={f.minVersion} onChange={(e) => setF({ ...f, minVersion: e.target.value })} /></Field>
        <div className="md:col-span-2"><Field label="Download / Play Store URL"><input className="input" type="url" value={f.downloadUrl} onChange={(e) => setF({ ...f, downloadUrl: e.target.value })} /></Field></div>
        <div className="md:col-span-2"><Field label="Release notes"><textarea className="input" value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} /></Field></div>
        <label className="flex items-center gap-2 text-sm md:col-span-2"><input type="checkbox" className="h-5 w-5" checked={f.forceUpdate} onChange={(e) => setF({ ...f, forceUpdate: e.target.checked })} /> Force update (versions below minimum must update)</label>
        <div className="md:col-span-2">{msg && <p className="mb-2 text-sm text-emerald-300">{msg}</p>}{err && <p className="mb-2 text-sm text-red-300" role="alert">{err}</p>}<button className="btn btn-primary">Save</button></div>
      </form>
    </>
  );
}
