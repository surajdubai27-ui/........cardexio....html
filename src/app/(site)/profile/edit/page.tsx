"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { updateProfile } from "firebase/auth";
import { useAuth } from "@/components/AuthProvider";
import { Field, PageHeader, RequireAuth } from "@/components/ui";
import { updateOwnProfile } from "@/lib/data";
import { uploadFile, uploadHint, validateFile } from "@/lib/upload";

function Inner() {
  const { user, profile } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [pct, setPct] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { setName(profile?.name ?? user?.displayName ?? ""); setPhone(profile?.phone ?? ""); }, [profile, user]);
  useEffect(() => { if (!file) return setPreview(""); const u = URL.createObjectURL(file); setPreview(u); return () => URL.revokeObjectURL(u); }, [file]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setBusy(true); setError("");
    try {
      let photoURL = profile?.photoURL;
      if (file) photoURL = (await uploadFile(file, "image", `users/${user.uid}/avatar`, setPct)).url;
      await updateOwnProfile(user.uid, { name: name.trim(), phone: phone.trim(), ...(photoURL ? { photoURL } : {}) });
      await updateProfile(user, { displayName: name.trim(), ...(photoURL ? { photoURL } : {}) });
      router.replace("/profile");
    } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="card mx-auto max-w-lg space-y-4 p-5">
      <div className="flex items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {(preview || profile?.photoURL) ? <img src={preview || profile?.photoURL} alt="Avatar preview" className="h-20 w-20 rounded-full object-cover" /> : <div className="h-20 w-20 rounded-full bg-panel2" />}
        <Field label="Profile photo" hint={uploadHint("image")}>
          <input type="file" accept="image/jpeg,image/png,image/webp" className="text-sm" onChange={(e) => { const f = e.target.files?.[0] ?? null; if (f) { const m = validateFile(f, "image"); if (m) { setError(m); return; } } setError(""); setFile(f); }} />
        </Field>
      </div>
      {busy && file && <div className="h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-bright" style={{ width: `${pct}%` }} /></div>}
      <Field label="Full name"><input className="input" required minLength={2} value={name} onChange={(e) => setName(e.target.value)} /></Field>
      <Field label="Phone / WhatsApp"><input className="input" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} /></Field>
      <Field label="Email"><input className="input opacity-60" value={user?.email ?? ""} disabled /></Field>
      {error && <p className="text-sm text-red-300" role="alert">{error}</p>}
      <div className="flex gap-2"><button className="btn btn-primary flex-1" disabled={busy}>{busy ? "Saving…" : "Save changes"}</button><button type="button" className="btn btn-ghost" onClick={() => router.back()}>Cancel</button></div>
    </form>
  );
}

export default function EditProfilePage() {
  return (<><PageHeader title="Edit profile" back /><RequireAuth><Inner /></RequireAuth></>);
}
