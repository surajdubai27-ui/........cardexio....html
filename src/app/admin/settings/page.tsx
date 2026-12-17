"use client";
import { useEffect, useState, type FormEvent } from "react";
import { deleteDoc, doc, collection } from "firebase/firestore";
import { useAuth } from "@/components/AuthProvider";
import { Field, PageHeader } from "@/components/ui";
import { Uploader } from "@/components/Uploader";
import { addAnnouncement, saveSettingsDoc } from "@/lib/data";
import { getFirebase } from "@/lib/firebase/config";
import { useCollection } from "@/lib/hooks";
import { COL, fmtDate, type Announcement } from "@/lib/types";

const num = (s: string) => (s.trim() === "" ? null : Number(s));

export default function AdminSettings() {
  const { settings } = useAuth();
  const [f, setF] = useState({ siteName: "", logoUrl: "", whatsapp: "", supportEmail: "", currency: "", shadowPro: "", royal: "", purchaseInstructions: "", appVersion: "" });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [annT, setAnnT] = useState("");
  const [annB, setAnnB] = useState("");
  const ann = useCollection<Omit<Announcement, "id">>((db) => collection(db, COL.announcements), "ann-admin");

  useEffect(() => setF({
    siteName: settings.siteName ?? "", logoUrl: settings.logoUrl ?? "", whatsapp: settings.whatsapp ?? "", supportEmail: settings.supportEmail ?? "", currency: settings.currency ?? "",
    shadowPro: settings.membershipPrices?.shadowPro?.toString() ?? "", royal: settings.membershipPrices?.royalMember?.toString() ?? "", purchaseInstructions: settings.purchaseInstructions ?? "", appVersion: settings.appVersion ?? "",
  }), [settings]);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });

  const save = async (e: FormEvent) => {
    e.preventDefault(); setMsg(""); setErr("");
    const sp = num(f.shadowPro), ro = num(f.royal);
    if ([sp, ro].some((x) => x !== null && (Number.isNaN(x) || x < 0))) return setErr("Prices must be positive numbers (or empty).");
    try {
      await saveSettingsDoc("site", { siteName: f.siteName.trim(), logoUrl: f.logoUrl.trim(), whatsapp: f.whatsapp.trim(), supportEmail: f.supportEmail.trim(), currency: f.currency.trim(), membershipPrices: { shadowPro: sp, royalMember: ro }, purchaseInstructions: f.purchaseInstructions, appVersion: f.appVersion.trim() });
      setMsg("Settings saved.");
    } catch (x) { setErr((x as Error).message); }
  };

  return (
    <>
      <PageHeader title="Website settings" subtitle="Nothing here is pre-filled with invented values — empty means “not configured”." />
      <form onSubmit={save} className="card grid gap-4 p-5 md:grid-cols-2">
        <Field label="Site name"><input className="input" value={f.siteName} onChange={set("siteName")} placeholder="CARDEXIO" /></Field>
        <Field label="Currency label"><input className="input" value={f.currency} onChange={set("currency")} placeholder="e.g. INR" /></Field>
        <Field label="WhatsApp support number" hint="International format, digits only, e.g. 9715XXXXXXXX"><input className="input" inputMode="tel" value={f.whatsapp} onChange={set("whatsapp")} /></Field>
        <Field label="Support email"><input className="input" type="email" value={f.supportEmail} onChange={set("supportEmail")} /></Field>
        <Field label="SHADOW PRO price"><input className="input" inputMode="decimal" value={f.shadowPro} onChange={set("shadowPro")} /></Field>
        <Field label="ROYAL MEMBER price"><input className="input" inputMode="decimal" value={f.royal} onChange={set("royal")} /></Field>
        <Field label="App / website version"><input className="input" value={f.appVersion} onChange={set("appVersion")} /></Field>
        <Field label="Logo URL"><input className="input" value={f.logoUrl} onChange={set("logoUrl")} /></Field>
        <div className="md:col-span-2"><Uploader kind="image" folder="branding" label="Upload logo" current={f.logoUrl} onDone={(u) => setF((x) => ({ ...x, logoUrl: u }))} /></div>
        <div className="md:col-span-2"><Field label="Purchase instructions (shown to students)" hint="Your real payment instructions. Leave empty to tell students to contact support."><textarea className="input min-h-32" value={f.purchaseInstructions} onChange={set("purchaseInstructions")} /></Field></div>
        <div className="md:col-span-2">{msg && <p className="mb-2 text-sm text-emerald-300" role="status">{msg}</p>}{err && <p className="mb-2 text-sm text-red-300" role="alert">{err}</p>}<button className="btn btn-primary">Save settings</button></div>
      </form>

      <section className="card mt-6 space-y-3 p-5"><h2 className="font-bold">Announcements</h2>
        <form className="grid gap-2" onSubmit={async (e) => { e.preventDefault(); await addAnnouncement(annT.trim(), annB.trim()); setAnnT(""); setAnnB(""); }}>
          <input className="input" placeholder="Title" required value={annT} onChange={(e) => setAnnT(e.target.value)} /><textarea className="input" placeholder="Message" required value={annB} onChange={(e) => setAnnB(e.target.value)} /><button className="btn btn-primary self-start">Publish announcement</button>
        </form>
        <ul className="space-y-2">{ann.data.map((a) => <li key={a.id} className="flex items-start justify-between gap-2 rounded-xl border border-line p-3 text-sm"><span><b>{a.title}</b> <span className="text-xs text-white/45">{fmtDate(a.createdAt)}</span><br /><span className="text-white/65">{a.body}</span></span><button className="btn btn-danger btn-sm" onClick={() => confirm("Delete announcement?") && deleteDoc(doc(getFirebase().db, COL.announcements, a.id))}>Delete</button></li>)}</ul>
      </section>
    </>
  );
}
