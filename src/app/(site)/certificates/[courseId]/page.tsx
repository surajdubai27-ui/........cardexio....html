"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { Empty, Logo, RequireAuth, Spinner } from "@/components/ui";
import { useCourse, useLessons, useMyProgress } from "@/lib/queries";
import { tsMillis } from "@/lib/types";

function Cert() {
  const { courseId } = useParams<{ courseId: string }>();
  const { user, profile } = useAuth();
  const course = useCourse(courseId);
  const lessons = useLessons(courseId);
  const prog = useMyProgress();
  if (course.loading || lessons.loading || prog.loading) return <Spinner />;
  const p = prog.data.find((x) => x.id === courseId);
  const done = new Set(p?.completedLessons ?? []);
  const complete = lessons.data.length > 0 && lessons.data.every((l) => done.has(l.id));
  if (!course.data || !complete) {
    return <Empty title="Certificate locked" hint="Complete 100% of the lessons in this course to unlock your certificate." action={<Link href={`/courses/${courseId}`} className="btn btn-primary">Back to course</Link>} />;
  }
  const when = tsMillis(p?.updatedAt) || Date.now();
  const certId = `CDX-${courseId.slice(0, 5).toUpperCase()}-${(user?.uid ?? "").slice(0, 6).toUpperCase()}`;
  return (
    <div className="mx-auto max-w-3xl">
      <div className="no-print mb-4 flex gap-2"><button className="btn btn-primary" onClick={() => window.print()}>🖨 Print / Save as PDF</button><Link href="/certificates" className="btn btn-ghost">All certificates</Link></div>
      <div className="relative overflow-hidden rounded-2xl border-4 border-double border-gold/70 bg-gradient-to-br from-panel2 to-ink p-8 text-center sm:p-12" style={{ colorScheme: "dark" }}>
        <div className="flex justify-center"><Logo size="md" /></div>
        <p className="mt-8 text-xs uppercase tracking-[0.4em] text-soft">Certificate of completion</p>
        <p className="mt-6 text-sm text-white/60">This certifies that</p>
        <h1 className="mt-2 text-3xl font-extrabold gold-text sm:text-4xl">{profile?.name || user?.displayName || user?.email}</h1>
        <p className="mt-4 text-sm text-white/60">has successfully completed all lessons of</p>
        <h2 className="mt-2 text-2xl font-bold">{course.data.title}</h2>
        <div className="mt-10 flex items-end justify-between text-xs text-white/55"><span>{new Date(when).toLocaleDateString(undefined, { dateStyle: "long" })}</span><span className="font-mono">ID: {certId}</span></div>
      </div>
    </div>
  );
}

export default function CertificatePage() {
  return <RequireAuth><Cert /></RequireAuth>;
}
