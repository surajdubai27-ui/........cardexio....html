"use client";
import Link from "next/link";
import { useMemo } from "react";
import { Thumb } from "@/components/CourseCard";
import { Empty, PageHeader, ProgressBar, RequireAuth, Spinner } from "@/components/ui";
import { useCourses, useMyProgress, useMyQuizResults } from "@/lib/queries";

function Inner() {
  const { data: courses, loading } = useCourses();
  const prog = useMyProgress();
  const quiz = useMyQuizResults();
  const rows = useMemo(
    () => prog.data.map((p) => ({ p, c: courses.find((c) => c.id === p.id) })).filter((r): r is { p: typeof r.p; c: NonNullable<typeof r.c> } => !!r.c),
    [prog.data, courses],
  );
  const totalDone = rows.reduce((s, r) => s + (r.p.completedLessons?.length ?? 0), 0);
  const avg = quiz.data.length ? Math.round(quiz.data.reduce((s, q) => s + q.percent, 0) / quiz.data.length) : 0;
  const completed = rows.filter((r) => r.c.lessonCount && (r.p.completedLessons?.length ?? 0) >= (r.c.lessonCount ?? 0)).length;

  if (loading || prog.loading) return <Spinner />;
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[["Courses started", rows.length], ["Lessons completed", totalDone], ["Courses finished", completed], ["Avg quiz score", `${avg}%`]].map(([l, v]) => (
          <div key={l as string} className="card p-4 text-center"><p className="text-2xl font-extrabold violet-text">{v}</p><p className="text-xs text-white/55">{l}</p></div>
        ))}
      </div>
      <section>
        <h2 className="mb-3 text-lg font-bold">Course progress</h2>
        {rows.length === 0 ? <Empty title="You haven't started a course" action={<Link href="/courses" className="btn btn-primary">Find a course</Link>} /> : (
          <div className="grid gap-3 md:grid-cols-2">
            {rows.map(({ p, c }) => {
              const total = c.lessonCount ?? 0;
              const done = p.completedLessons?.length ?? 0;
              const pct = total ? Math.min(100, Math.round((done / total) * 100)) : 0;
              return (
                <Link key={c.id} href={p.lastLessonId ? `/learn/${c.id}/${p.lastLessonId}` : `/courses/${c.id}`} className="card card-hover flex gap-3 p-3">
                  <div className="h-20 w-28 shrink-0 overflow-hidden rounded-lg"><Thumb src={c.thumbnail} title={c.title} /></div>
                  <div className="min-w-0 flex-1 space-y-2"><h3 className="line-clamp-2 text-sm font-bold">{c.title}</h3><ProgressBar value={pct} gold={pct === 100} /><p className="text-xs text-white/55">{done}/{total} lessons · {pct}%</p></div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
      <section>
        <h2 className="mb-3 text-lg font-bold">Quiz results</h2>
        {quiz.data.length === 0 ? <p className="text-sm text-white/55">No quizzes taken yet.</p> : (
          <ul className="grid gap-2 md:grid-cols-2">
            {quiz.data.map((q) => (
              <li key={q.id} className="card flex items-center justify-between p-3 text-sm">
                <span className="min-w-0 truncate">{courses.find((c) => c.id === q.courseId)?.title ?? q.courseId}</span>
                <span className={`font-bold ${q.percent >= 70 ? "text-emerald-300" : "text-gold"}`}>{q.score}/{q.total}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <Link href="/certificates" className="btn btn-gold">🏆 My certificates</Link>
    </div>
  );
}

export default function ProgressPage() {
  return (<><PageHeader title="My learning" subtitle="Progress synced with the CARDEXIO app." /><RequireAuth><Inner /></RequireAuth></>);
}
