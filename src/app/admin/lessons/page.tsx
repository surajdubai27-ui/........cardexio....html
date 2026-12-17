"use client";
import { useEffect, useState, type FormEvent } from "react";
import { doc, getDoc } from "firebase/firestore";
import { Empty, Field, Modal, PageHeader, Spinner } from "@/components/ui";
import { Uploader } from "@/components/Uploader";
import { deleteLesson, saveLesson } from "@/lib/data";
import { getFirebase } from "@/lib/firebase/config";
import { parseVideo } from "@/lib/media";
import { useCourses, useLessons } from "@/lib/queries";
import { COL, type LessonContent, type LessonMeta, type QuizQuestion, type Resource } from "@/lib/types";

interface Form {
  id: string | null; title: string; description: string; order: number; duration: string; isPreview: boolean;
  videoUrl: string; notes: string; resources: Resource[]; quiz: QuizQuestion[];
}
const newQ = (): QuizQuestion => ({ question: "", options: ["", "", "", ""], answer: 0, explanation: "" });

export default function AdminLessons() {
  const { data: courses, loading } = useCourses(true);
  const [courseId, setCourseId] = useState("");
  useEffect(() => { if (!courseId && courses[0]) setCourseId(courses[0].id); }, [courses, courseId]);
  const lessons = useLessons(courseId || undefined);
  const [form, setForm] = useState<Form | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");

  const blank = (): Form => ({ id: null, title: "", description: "", order: (lessons.data.at(-1)?.order ?? 0) + 1, duration: "", isPreview: false, videoUrl: "", notes: "", resources: [], quiz: [] });

  const edit = async (l: LessonMeta) => {
    setErr("");
    const snap = await getDoc(doc(getFirebase().db, COL.courses, courseId, COL.lessonContent, l.id));
    const c = (snap.data() ?? {}) as Partial<LessonContent>;
    setForm({ id: l.id, title: l.title, description: l.description ?? "", order: l.order, duration: l.duration ?? "", isPreview: !!l.isPreview, videoUrl: c.videoUrl ?? "", notes: c.notes ?? "", resources: c.resources ?? [], quiz: c.quiz ?? [] });
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form) return;
    for (const [i, q] of form.quiz.entries()) {
      if (!q.question.trim() || q.options.filter((o) => o.trim()).length < 2) return setErr(`Quiz question ${i + 1} needs text and at least 2 options.`);
      if (!q.options[q.answer]?.trim()) return setErr(`Quiz question ${i + 1}: the correct answer option is empty.`);
    }
    setBusy(true); setErr("");
    try {
      await saveLesson(courseId, form.id,
        { title: form.title.trim(), description: form.description.trim(), order: Number(form.order) || 0, duration: form.duration.trim(), isPreview: form.isPreview },
        { videoUrl: form.videoUrl.trim(), notes: form.notes, resources: form.resources.filter((r) => r.url.trim()), quiz: form.quiz });
      setMsg("Lesson saved."); setForm(null);
    } catch (x) { setErr((x as Error).message); } finally { setBusy(false); }
  };

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => (f ? { ...f, [k]: v } : f));
  const video = form ? parseVideo(form.videoUrl) : null;

  return (
    <>
      <PageHeader title="Lesson management" actions={<button className="btn btn-primary" disabled={!courseId} onClick={() => setForm(blank())}>+ Add lesson</button>} />
      {loading ? <Spinner /> : courses.length === 0 ? <Empty title="Create a course first" /> : (
        <>
          <select className="input mb-4 sm:max-w-md" value={courseId} onChange={(e) => setCourseId(e.target.value)} aria-label="Course">{courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select>
          {msg && <p className="mb-3 text-sm text-emerald-300" role="status">{msg}</p>}
          {lessons.loading ? <Spinner /> : lessons.data.length === 0 ? <Empty title="No lessons yet" /> : (
            <ul className="space-y-2">
              {lessons.data.map((l) => (
                <li key={l.id} className="card flex flex-wrap items-center gap-3 p-3 text-sm">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-xs font-bold">{l.order}</span>
                  <span className="min-w-0 flex-1"><b className="block truncate">{l.title}</b><span className="text-xs text-white/50">{l.duration || "—"} {l.isPreview && "· PREVIEW"}</span></span>
                  <button className="btn btn-ghost btn-sm" onClick={() => edit(l)}>Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={async () => { if (confirm(`Delete lesson "${l.title}"?`)) { try { await deleteLesson(courseId, l.id); } catch (x) { setErr((x as Error).message); } } }}>Delete</button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      <Modal open={!!form} onClose={() => setForm(null)} title={form?.id ? "Edit lesson" : "New lesson"}>
        {form && (
          <form onSubmit={submit} className="space-y-4">
            <Field label="Title"><input className="input" required value={form.title} onChange={(e) => set("title", e.target.value)} /></Field>
            <Field label="Description"><textarea className="input" value={form.description} onChange={(e) => set("description", e.target.value)} /></Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Order"><input className="input" type="number" value={form.order} onChange={(e) => set("order", Number(e.target.value))} /></Field>
              <Field label="Duration"><input className="input" placeholder="e.g. 12:30" value={form.duration} onChange={(e) => set("duration", e.target.value)} /></Field>
            </div>
            <Field label="Video URL" hint="YouTube, Google Drive share link, or a direct .mp4/.webm file. Other hosts open externally.">
              <input className="input" type="url" value={form.videoUrl} onChange={(e) => set("videoUrl", e.target.value)} />
            </Field>
            {form.videoUrl && <p className="text-xs text-white/55">Detected: {video ? (video.kind === "external" ? "external link (opens in new tab)" : video.kind) : "invalid URL"}</p>}
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-5 w-5" checked={form.isPreview} onChange={(e) => set("isPreview", e.target.checked)} /> Free preview lesson (visible without unlocking)</label>
            <Field label="Notes"><textarea className="input min-h-32" value={form.notes} onChange={(e) => set("notes", e.target.value)} /></Field>

            <div className="space-y-2"><span className="label">Resources</span>
              {form.resources.map((r, i) => (
                <div key={i} className="flex gap-2"><input className="input" placeholder="Title" value={r.title} onChange={(e) => set("resources", form.resources.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} /><input className="input" placeholder="URL" value={r.url} onChange={(e) => set("resources", form.resources.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)))} /><button type="button" className="btn btn-danger btn-sm" onClick={() => set("resources", form.resources.filter((_, j) => j !== i))} aria-label="Remove resource">✕</button></div>
              ))}
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => set("resources", [...form.resources, { title: "", url: "", type: "link" }])}>+ Add link resource</button>
              <Uploader kind="pdf" folder={`resources/${courseId}`} label="Upload PDF resource" onDone={(url, _p, f) => set("resources", [...form.resources, { title: f.name.replace(/\.pdf$/i, ""), url, type: "pdf" }])} />
            </div>

            <div className="space-y-3"><span className="label">Quiz</span>
              {form.quiz.map((q, qi) => (
                <div key={qi} className="rounded-xl border border-line p-3">
                  <div className="mb-2 flex gap-2"><input className="input" placeholder={`Question ${qi + 1}`} value={q.question} onChange={(e) => set("quiz", form.quiz.map((x, j) => (j === qi ? { ...x, question: e.target.value } : x)))} /><button type="button" className="btn btn-danger btn-sm" onClick={() => set("quiz", form.quiz.filter((_, j) => j !== qi))} aria-label="Remove question">✕</button></div>
                  {q.options.map((o, oi) => (
                    <div key={oi} className="mb-1.5 flex items-center gap-2"><input type="radio" name={`ans-${qi}`} checked={q.answer === oi} onChange={() => set("quiz", form.quiz.map((x, j) => (j === qi ? { ...x, answer: oi } : x)))} aria-label={`Option ${oi + 1} is correct`} className="h-5 w-5" /><input className="input" placeholder={`Option ${oi + 1}`} value={o} onChange={(e) => set("quiz", form.quiz.map((x, j) => (j === qi ? { ...x, options: x.options.map((y, k) => (k === oi ? e.target.value : y)) } : x)))} /></div>
                  ))}
                  <input className="input mt-1" placeholder="Explanation (optional)" value={q.explanation ?? ""} onChange={(e) => set("quiz", form.quiz.map((x, j) => (j === qi ? { ...x, explanation: e.target.value } : x)))} />
                </div>
              ))}
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => set("quiz", [...form.quiz, newQ()])}>+ Add question</button>
            </div>
            {err && <p className="text-sm text-red-300" role="alert">{err}</p>}
            <div className="flex gap-2"><button className="btn btn-primary flex-1" disabled={busy}>{busy ? "Saving…" : "Save lesson"}</button><button type="button" className="btn btn-ghost" onClick={() => setForm(null)}>Cancel</button></div>
          </form>
        )}
      </Modal>
    </>
  );
}
