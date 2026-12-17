"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { Thumb } from "@/components/CourseCard";
import { Empty, ErrorBox, PageHeader, ProgressBar, Spinner } from "@/components/ui";
import { canAccessCourse, tierBadgeClass } from "@/lib/access";
import { useCourse, useLessons, useMyProgress } from "@/lib/queries";
import { fmtPrice } from "@/lib/types";

export default function CourseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user, membership, unlocked, isAdmin } = useAuth();
  const { data: course, loading, error } = useCourse(id);
  const lessons = useLessons(id);
  const prog = useMyProgress();

  if (loading) return <Spinner label="Loading course…" />;
  if (error) return <ErrorBox message={error} />;
  if (!course || course.published === false && !isAdmin) return <Empty title="Course not found" action={<Link href="/courses" className="btn btn-primary">Browse courses</Link>} />;

  const open = canAccessCourse(course, membership, unlocked, isAdmin);
  const mine = prog.data.find((p) => p.id === id);
  const done = new Set(mine?.completedLessons ?? []);
  const total = lessons.data.length || course.lessonCount || 0;
  const pct = total ? Math.round((lessons.data.filter((l) => done.has(l.id)).length / total) * 100) : 0;
  const first = lessons.data[0];
  const resumeId = mine?.lastLessonId && lessons.data.some((l) => l.id === mine.lastLessonId) ? mine.lastLessonId : first?.id;

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title={course.title} back />
      <div className="card overflow-hidden">
        <div className="aspect-video bg-panel2"><Thumb src={course.banner || course.thumbnail} title={course.title} /></div>
        <div className="space-y-5 p-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`chip ${tierBadgeClass(course.accessTier)}`}>{course.accessTier}</span>
            {course.category && <span className="chip border-line text-soft">{course.category}</span>}
            <span className="text-xs text-white/55">{total} lessons</span>
            {course.instructor && <span className="text-xs text-white/55">· {course.instructor}</span>}
          </div>
          {course.description && <p className="prose-notes">{course.description}</p>}

          {user && open && total > 0 && <div className="space-y-1"><ProgressBar value={pct} /><p className="text-xs text-white/55">{pct}% complete</p></div>}

          <div className="flex flex-wrap gap-3">
            {open ? (
              resumeId ? <Link href={`/learn/${id}/${resumeId}`} className="btn btn-primary">{mine?.lastLessonId ? "Continue learning" : "Start course"} ▶</Link> : <span className="text-sm text-white/55">Lessons are coming soon.</span>
            ) : (
              <>
                <Link href={user ? `/purchase/${id}` : `/login?next=/purchase/${id}`} className="btn btn-gold">Buy · {fmtPrice(course.price, course.currency)}</Link>
                <Link href="/membership" className="btn btn-primary">Get {course.accessTier}</Link>
                <Link href="/redeem" className="btn btn-ghost">Redeem code</Link>
              </>
            )}
            {pct === 100 && <Link href={`/certificates/${id}`} className="btn btn-gold">🏆 Certificate</Link>}
          </div>
          {!open && <p className="text-xs text-white/50">🔒 This course requires {course.accessTier} membership, a verified purchase, or a valid redeem code. Preview lessons (if any) are playable.</p>}
        </div>
      </div>

      {!!course.outcomes?.length && (
        <section className="card mt-5 p-5">
          <h2 className="mb-3 font-bold">What you will learn</h2>
          <ul className="grid gap-2 sm:grid-cols-2">{course.outcomes.map((o, i) => <li key={i} className="flex gap-2 text-sm text-white/80"><span className="text-gold">✦</span>{o}</li>)}</ul>
        </section>
      )}

      <section className="card mt-5 p-5">
        <h2 className="mb-3 font-bold">Lessons</h2>
        {lessons.loading ? <Spinner /> : lessons.data.length === 0 ? <p className="text-sm text-white/55">No lessons yet.</p> : (
          <ol className="divide-y divide-line">
            {lessons.data.map((l, i) => {
              const playable = open || l.isPreview;
              return (
                <li key={l.id}>
                  <Link href={playable ? `/learn/${id}/${l.id}` : `/purchase/${id}`} className="flex min-h-14 items-center gap-3 py-2.5">
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${done.has(l.id) ? "bg-emerald-500/20 text-emerald-300" : "bg-white/8 text-white/70"}`}>{done.has(l.id) ? "✓" : i + 1}</span>
                    <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{l.title}</span>{l.duration && <span className="text-xs text-white/50">{l.duration}</span>}</span>
                    {l.isPreview && !open && <span className="chip border-emerald-400/40 text-emerald-300">PREVIEW</span>}
                    {!playable && <span aria-label="Locked">🔒</span>}
                  </Link>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </div>
  );
}
