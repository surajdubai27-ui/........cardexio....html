"use client";
import { useState, type FormEvent } from "react";
import { addDoc, collection, deleteDoc, doc } from "firebase/firestore";
import { Empty, ErrorBox, Field, Modal, PageHeader, Spinner } from "@/components/ui";
import { Thumb } from "@/components/CourseCard";
import { Uploader } from "@/components/Uploader";
import { deleteCourseCascade, saveCourse } from "@/lib/data";
import { getFirebase } from "@/lib/firebase/config";
import { useCategories, useCourses } from "@/lib/queries";
import { COL, TIERS, fmtPrice, type Course, type Tier } from "@/lib/types";
import { tierBadgeClass } from "@/lib/access";

interface Form {
  id: string | null; title: string; description: string; category: string; accessTier: Tier; price: string; currency: string;
  instructor: string; outcomes: string; thumbnail: string; banner: string; published: boolean;
}
const blank: Form = { id: null, title: "", description: "", category: "", accessTier: "FREE", price: "", currency: "", instructor: "", outcomes: "", thumbnail: "", banner: "", published: true };

export default function AdminCourses() {
  const { data: courses, loading, error } = useCourses(true);
  const cats = useCategories();
  const [form, setForm] = useState<Form | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [newCat, setNewCat] = useState("");

  const edit = (c: Course) => setForm({
    id: c.id, title: c.title ?? "", description: c.description ?? "", category: c.category ?? "", accessTier: c.accessTier, price: c.price == null ? "" : String(c.price),
    currency: c.currency ?? "", instructor: c.instructor ?? "", outcomes: (c.outcomes ?? []).join("\n"), thumbnail: c.thumbnail ?? "", banner: c.banner ?? "", published: c.published !== false,
  });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const price = form.price.trim() === "" ? null : Number(form.price);
    if (price !== null && (Number.isNaN(price) || price < 0)) return setErr("Price must be a positive number or empty.");
    setBusy(true); setErr("");
    try {
      await saveCourse(form.id, {
        title: form.title.trim(), description: form.description.trim(), category: form.category.trim(), accessTier: form.accessTier, price, currency: form.currency.trim(),
        instructor: form.instructor.trim(), outcomes: form.outcomes.split("\n").map((s) => s.trim()).filter(Boolean), thumbnail: form.thumbnail.trim(), banner: form.banner.trim(), published: form.published,
      });
      setMsg(form.id ? "Course updated." : "Course created."); setForm(null);
    } catch (x) { setErr((x as Error).message); } finally { setBusy(false); }
  };

  const remove = async (c: Course) => {
    if (!confirm(`Delete "${c.title}" and ALL its lessons? This cannot be undone.`)) return;
    try { await deleteCourseCascade(c.id); setMsg("Course deleted."); } catch (x) { setErr((x as Error).message); }
  };
  const togglePublish = (c: Course) => saveCourse(c.id, { published: c.published === false } as Omit<Course, "id">).catch((x) => setErr((x as Error).message));
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => (f ? { ...f, [k]: v } : f));

  return (
    <>
      <PageHeader title="Course management" subtitle="Changes appear in the Android app instantly (same database)." actions={<button className="btn btn-primary" onClick={() => setForm(blank)}>+ New course</button>} />
      {msg && <p className="mb-3 text-sm text-emerald-300" role="status">{msg}</p>}
      {err && !form && <p className="mb-3 text-sm text-red-300" role="alert">{err}</p>}
      {error ? <ErrorBox message={error} /> : loading ? <Spinner /> : courses.length === 0 ? <Empty title="No courses yet" /> : (
        <ul className="space-y-3">
          {courses.map((c) => (
            <li key={c.id} className="card flex flex-wrap items-center gap-3 p-3">
              <div className="h-16 w-28 shrink-0 overflow-hidden rounded-lg"><Thumb src={c.thumbnail} title={c.title} /></div>
              <div className="min-w-0 flex-1"><h3 className="truncate font-bold">{c.title}</h3>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-white/55"><span className={`chip ${tierBadgeClass(c.accessTier)}`}>{c.accessTier}</span><span>{c.category || "No category"}</span><span>{fmtPrice(c.price, c.currency)}</span><span>{c.lessonCount ?? 0} lessons</span><span className={c.published === false ? "text-gold" : "text-emerald-300"}>{c.published === false ? "Draft" : "Published"}</span></div></div>
              <div className="flex flex-wrap gap-2"><button className="btn btn-ghost btn-sm" onClick={() => togglePublish(c)}>{c.published === false ? "Publish" : "Unpublish"}</button><button className="btn btn-ghost btn-sm" onClick={() => edit(c)}>Edit</button><button className="btn btn-danger btn-sm" onClick={() => remove(c)}>Delete</button></div>
            </li>
          ))}
        </ul>
      )}

      <section className="card mt-8 p-4">
        <h2 className="mb-3 font-bold">Categories</h2>
        <div className="mb-3 flex flex-wrap gap-2">{cats.data.map((c) => <span key={c.id} className="chip border-line text-soft">{c.name}<button aria-label={`Delete ${c.name}`} className="ml-1 text-red-300" onClick={() => confirm(`Delete category "${c.name}"?`) && deleteDoc(doc(getFirebase().db, COL.categories, c.id))}>✕</button></span>)}{cats.data.length === 0 && <span className="text-sm text-white/50">No category documents (categories are also derived from courses).</span>}</div>
        <form className="flex gap-2" onSubmit={async (e) => { e.preventDefault(); if (!newCat.trim()) return; await addDoc(collection(getFirebase().db, COL.categories), { name: newCat.trim(), order: cats.data.length }); setNewCat(""); }}>
          <input className="input" placeholder="New category" value={newCat} onChange={(e) => setNewCat(e.target.value)} /><button className="btn btn-primary">Add</button>
        </form>
      </section>

      <Modal open={!!form} onClose={() => setForm(null)} title={form?.id ? "Edit course" : "New course"}>
        {form && (
          <form onSubmit={submit} className="space-y-4">
            <Field label="Title"><input className="input" required value={form.title} onChange={(e) => set("title", e.target.value)} /></Field>
            <Field label="Description"><textarea className="input" value={form.description} onChange={(e) => set("description", e.target.value)} /></Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Category"><input className="input" list="cat-list" value={form.category} onChange={(e) => set("category", e.target.value)} /><datalist id="cat-list">{cats.data.map((c) => <option key={c.id} value={c.name} />)}</datalist></Field>
              <Field label="Access tier"><select className="input" value={form.accessTier} onChange={(e) => set("accessTier", e.target.value as Tier)}>{TIERS.map((t) => <option key={t}>{t}</option>)}</select></Field>
              <Field label="Price (empty = not for sale)"><input className="input" inputMode="decimal" value={form.price} onChange={(e) => set("price", e.target.value)} /></Field>
              <Field label="Currency"><input className="input" value={form.currency} onChange={(e) => set("currency", e.target.value)} placeholder="e.g. INR" /></Field>
              <Field label="Instructor"><input className="input" value={form.instructor} onChange={(e) => set("instructor", e.target.value)} /></Field>
            </div>
            <Field label="Learning outcomes (one per line)"><textarea className="input" value={form.outcomes} onChange={(e) => set("outcomes", e.target.value)} /></Field>
            <Uploader kind="image" folder="thumbnails" label="Thumbnail" current={form.thumbnail} onDone={(u) => set("thumbnail", u)} />
            <Field label="Thumbnail URL"><input className="input" value={form.thumbnail} onChange={(e) => set("thumbnail", e.target.value)} /></Field>
            <Uploader kind="image" folder="banners" label="Course banner" current={form.banner} onDone={(u) => set("banner", u)} />
            <Field label="Banner URL"><input className="input" value={form.banner} onChange={(e) => set("banner", e.target.value)} /></Field>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.published} onChange={(e) => set("published", e.target.checked)} className="h-5 w-5" /> Published (visible to students)</label>
            {err && <p className="text-sm text-red-300" role="alert">{err}</p>}
            <div className="flex gap-2"><button className="btn btn-primary flex-1" disabled={busy}>{busy ? "Saving…" : "Save course"}</button><button type="button" className="btn btn-ghost" onClick={() => setForm(null)}>Cancel</button></div>
          </form>
        )}
      </Modal>
    </>
  );
}
