"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { Quiz } from "@/components/Quiz";
import { ResourceList } from "@/components/PdfViewer";
import { VideoPlayer } from "@/components/VideoPlayer";
import { Empty, ErrorBox, ProgressBar, RequireAuth, Spinner } from "@/components/ui";
import { canAccessCourse } from "@/lib/access";
import { saveQuizResult, setLessonCompleted, touchLastLesson } from "@/lib/data";
import { useCourse, useLessonContent, useLessons, useMyProgress, useMyQuizResults, useQueryParam } from "@/lib/queries";

type Tab = "lessons" | "notes" | "resources" | "quiz";

function Player() {
  const { courseId, lessonId } = useParams<{ courseId: string; lessonId: string }>();
  const { user, membership, unlocked, isAdmin } = useAuth();
  const course = useCourse(courseId);
  const lessons = useLessons(courseId);
  const prog = useMyProgress();
  const results = useMyQuizResults();
  const qTab = useQueryParam("tab");
  const [tab, setTab] = useState<Tab>("lessons");
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (["notes", "resources", "quiz", "lessons"].includes(qTab)) setTab(qTab as Tab); }, [qTab]);

  const idx = lessons.data.findIndex((l) => l.id === lessonId);
  const lesson = lessons.data[idx];
  const courseOpen = course.data ? canAccessCourse(course.data, membership, unlocked, isAdmin) : false;
  const allowed = courseOpen || !!lesson?.isPreview;
  const content = useLessonContent(courseId, lessonId, !!lesson && allowed);

  useEffect(() => { if (user && lesson && allowed) touchLastLesson(user.uid, courseId, lessonId).catch(() => undefined); }, [user, lesson, allowed, courseId, lessonId]);

  if (course.loading || lessons.loading) return <Spinner label="Loading lesson…" />;
  if (!course.data || !lesson) return <Empty title="Lesson not found" action={<Link href={`/courses/${courseId}`} className="btn btn-primary">Back to course</Link>} />;
  if (!allowed || content.error === "permission-denied") {
    return (
      <Empty
        title="This lesson is locked"
        hint={`Requires ${course.data.accessTier} membership, a verified purchase, or a redeem code. Access is enforced by the server rules, not just this page.`}
        action={<div className="flex flex-wrap justify-center gap-2"><Link href={`/purchase/${courseId}`} className="btn btn-gold">Buy course</Link><Link href="/membership" className="btn btn-primary">Membership</Link><Link href="/redeem" className="btn btn-ghost">Redeem code</Link></div>}
      />
    );
  }

  const done = new Set(prog.data.find((p) => p.id === courseId)?.completedLessons ?? []);
  const doneCount = lessons.data.filter((l) => done.has(l.id)).length;
  const pct = Math.round((doneCount / lessons.data.length) * 100);
  const isDone = done.has(lessonId);
  const prev = lessons.data[idx - 1];
  const next = lessons.data[idx + 1];
  const c = content.data;
  const quiz = c?.quiz ?? [];
  const previous = results.data.find((r) => r.id === `${courseId}_${lessonId}`);
  const nextHref = (l?: { id: string }) => (l ? `/learn/${courseId}/${l.id}` : "");

  const toggle = async () => {
    if (!user || !courseOpen) return;
    setBusy(true);
    try { await setLessonCompleted(user.uid, courseId, lessonId, !isDone); } finally { setBusy(false); }
  };

  const tabs: [Tab, string][] = [["lessons", "Lessons"], ["notes", "Notes"], ["resources", `Resources${c?.resources?.length ? ` (${c.resources.length})` : ""}`], ["quiz", `Quiz${quiz.length ? ` (${quiz.length})` : ""}`]];

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_22rem]">
      <div className="min-w-0 space-y-4">
        <Link href={`/courses/${courseId}`} className="text-xs font-semibold text-soft">← {course.data.title}</Link>
        {content.loading ? <div className="skeleton aspect-video" /> : <VideoPlayer url={c?.videoUrl} title={lesson.title} />}
        <div>
          <h1 className="text-xl font-extrabold sm:text-2xl">{lesson.title}</h1>
          {lesson.description && <p className="mt-1 text-sm text-white/65">{lesson.description}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {prev ? <Link href={nextHref(prev)} className="btn btn-ghost btn-sm">← Previous</Link> : <span />}
          {courseOpen && <button className={`btn btn-sm ${isDone ? "btn-ghost" : "btn-primary"}`} disabled={busy} onClick={toggle}>{isDone ? "✓ Completed (undo)" : "Mark as complete"}</button>}
          {next && <Link href={nextHref(next)} className="btn btn-primary btn-sm ml-auto">Next →</Link>}
        </div>
        {!courseOpen && <p className="text-xs text-gold">Free preview lesson — progress is saved only for unlocked courses.</p>}
      </div>

      <aside className="min-w-0 space-y-3 lg:sticky lg:top-20 lg:self-start">
        <div className="card p-3">
          <div className="mb-1 flex justify-between text-xs text-white/60"><span>Course progress</span><span>{pct}%</span></div>
          <ProgressBar value={pct} gold={pct === 100} />
          {pct === 100 && <Link href={`/certificates/${courseId}`} className="btn btn-gold btn-sm mt-3 w-full">🏆 Get certificate</Link>}
        </div>
        <div className="flex gap-1 overflow-x-auto rounded-xl border border-line bg-panel p-1" role="tablist">
          {tabs.map(([k, l]) => (
            <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`min-h-10 flex-1 whitespace-nowrap rounded-lg px-3 text-xs font-bold ${tab === k ? "bg-bright/25 text-soft" : "text-white/55"}`}>{l}</button>
          ))}
        </div>
        <div className="card max-h-[60dvh] overflow-y-auto p-3">
          {tab === "lessons" && (
            <ol className="space-y-1">
              {lessons.data.map((l, i) => {
                const ok = courseOpen || l.isPreview;
                return (
                  <li key={l.id}>
                    <Link href={ok ? nextHref(l) : `/purchase/${courseId}`} className={`flex min-h-12 items-center gap-2 rounded-lg px-2 py-1.5 text-sm ${l.id === lessonId ? "bg-bright/20" : "hover:bg-white/5"}`}>
                      <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] ${done.has(l.id) ? "bg-emerald-500/25 text-emerald-300" : "bg-white/10"}`}>{done.has(l.id) ? "✓" : i + 1}</span>
                      <span className="min-w-0 flex-1 truncate">{l.title}</span>
                      {!ok && <span aria-hidden>🔒</span>}
                    </Link>
                  </li>
                );
              })}
            </ol>
          )}
          {tab === "notes" && (content.loading ? <Spinner /> : c?.notes ? <div className="prose-notes text-sm">{c.notes}</div> : <p className="text-sm text-white/55">No notes for this lesson.</p>)}
          {tab === "resources" && (content.loading ? <Spinner /> : <ResourceList resources={c?.resources ?? []} />)}
          {tab === "quiz" && (content.loading ? <Spinner /> : quiz.length === 0 ? <p className="text-sm text-white/55">No quiz for this lesson.</p> : user ? (
            <Quiz key={lessonId} questions={quiz} previous={previous} onSubmit={(s, t) => saveQuizResult(user.uid, courseId, lessonId, s, t)} />
          ) : null)}
        </div>
        {content.error && content.error !== "permission-denied" && <ErrorBox message={content.error} />}
      </aside>
    </div>
  );
}

export default function LessonPage() {
  return <RequireAuth><Player /></RequireAuth>;
}
