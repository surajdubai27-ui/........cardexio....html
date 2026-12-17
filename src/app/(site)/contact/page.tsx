"use client";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/components/AuthProvider";
import { Field, PageHeader } from "@/components/ui";
import { whatsappLink } from "@/lib/media";

export default function ContactPage() {
  const { settings, user } = useAuth();
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const email = settings.supportEmail;
  const wa = whatsappLink(settings.whatsapp, "Hello CARDEXIO support,");
  const send = (e: FormEvent) => {
    e.preventDefault();
    if (!email) return;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message + (user?.email ? `\n\nAccount: ${user.email}` : ""))}`;
  };
  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title="Contact us" subtitle="Support contact details are managed by the CARDEXIO admin." />
      <div className="card mb-4 space-y-2 p-4 text-sm">
        {wa ? <a className="btn btn-primary w-full" href={wa} target="_blank" rel="noopener noreferrer">💬 Chat on WhatsApp</a> : <p className="text-white/55">WhatsApp support is not configured yet.</p>}
        {email ? <p className="text-white/70">Email: <a className="text-soft underline" href={`mailto:${email}`}>{email}</a></p> : <p className="text-white/55">Support email is not configured yet.</p>}
      </div>
      {email && (
        <form onSubmit={send} className="card space-y-4 p-5">
          <Field label="Subject"><input className="input" required value={subject} onChange={(e) => setSubject(e.target.value)} /></Field>
          <Field label="Message" hint="Opens your email app with this message addressed to support."><textarea className="input" required value={message} onChange={(e) => setMessage(e.target.value)} /></Field>
          <button className="btn btn-primary w-full">Send email</button>
        </form>
      )}
    </div>
  );
}
