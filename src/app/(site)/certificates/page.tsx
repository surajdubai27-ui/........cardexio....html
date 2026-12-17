"use client";
import Link from "next/link";
import { Empty, PageHeader, RequireAuth, Spinner } from "@/components/ui";
import { useCourses, useMyProgress } from "@/lib/queries";

function Inner() {
  const { data: courses, loading } = useCourses();
  const prog = useMyProgress();
  if (loading || prog.loading) return <Spinner />;
  const earned = prog.data
    .map((p) => ({ p, c: courses.find((c) => c.id === p.id) }))
    .filter((r) => r.c && (r.c.lessonCount ?? 0) > 0 && (r.p.completedLessons?.length ?? 0) >= (r.c.lessonCount ?? 0));
  const inProgress = prog.data.filter((p) => !earned.some((e) => e.p.id === p.id) && courses.some((c) => c.id === p.id));

  return (
    <div className="space-y-6">
      {earned.length === 0 ? <Empty title="No certificates yet" hint="Certificates unlock only when you complete 100% of a course's lessons." action={<Link href="/progress" className="btn btn-primary">View my progress</Link>} /> : (
        <div className="grid gap-3 md:grid-cols-2">
          {earned.map(({ c }) => (
            <Link key={c!.id} href={`/certificates/${c!.id}`} className="card card-hover border-gold/40 p-5">
              <p className="text-3xl" aria-hidden>🏆</p>
              <h3 className="mt-2 font-bold gold-text">{c!.title}</h3>
              <p className="text-xs text-white/55">View & print certificate →</p>
            </Link>
          ))}
        </div>
      )}
      {inProgress.length > 0 && <p className="text-sm text-white/55">🔒 {inProgress.length} course(s) in progress — finish all lessons to unlock their certificates.</p>}
    </div>
  );
}

export default function CertificatesPage() {
  return (<><PageHeader title="Certificates" subtitle="Earned by completing every lesson in a course." /><RequireAuth><Inner /></RequireAuth></>);
}
