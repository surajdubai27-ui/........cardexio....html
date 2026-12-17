"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "./AuthProvider";
import { ResourceList } from "./PdfViewer";
import { Empty, ErrorBox, PageHeader, RequireAuth, Spinner } from "./ui";
import { canAccessCourse } from "@/lib/access";
import { useAllLessonContent, useCourses, useLessons } from "@/lib/queries";

function Inner({ mode }: { mode: "notes" | "resources" }) {
  const { membership, unlocked, isAdmin } = useAuth();
  const { data: courses, loading } = useCourses();
  const open = useMemo(() => courses.filter((c) => canAccessCourse(c, membership, unlocked, isAdmin)), [courses, membership, unlocked, isAdmin]);
  const [courseId, setCourseId] = useState("");
  useEffect(() => { if (!courseId && open[0]) setCourseId(open[0].id); }, [open, courseId]);
  const lessons = useLessons(courseId || undefined);
  const contents = useAllLessonContent(courseId || undefined, !!courseId);
  const cmap = useMemo(() => new Map(contents.data.map((c) => [c.id, c])), [contents.data]);

  if (loading) return <Spinner />;
  if (!open.length) return <Empty title="No unlocked courses yet" hint="Unlock a course with a membership, purchase or redeem code to see its materials." action={<Link href="/courses" className="btn btn-primary">Browse courses</Link>} />;

  return (
    <div className="space-y-4">
      <select className="input sm:max-w-md" value={courseId} onChange={(e) => setCourseId(e.target.value)} aria-label="Course">
        {open.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
      </select>
      {contents.error ? <ErrorBox message={contents.error} /> : contents.loading ? <Spinner /> : (
        <div className="space-y-4">
          {lessons.data.map((l) => {
            const c = cmap.get(l.id);
            const has = mode === "notes" ? !!c?.notes : !!c?.resources?.length;
            if (!has) return null;
            return (
              <section key={l.id} className="card p-4">
                <div className="mb-3 flex items-center justify-between gap-2"><h2 className="font-bold">{l.title}</h2><Link className="text-xs font-semibold text-soft" href={`/learn/${courseId}/${l.id}?tab=${mode}`}>Open lesson →</Link></div>
                {mode === "notes" ? <div className="prose-notes text-sm">{c?.notes}</div> : <ResourceList resources={c?.resources ?? []} />}
              </section>
            );
          })}
          {lessons.data.every((l) => !(mode === "notes" ? cmap.get(l.id)?.notes : cmap.get(l.id)?.resources?.length)) && <Empty title={mode === "notes" ? "No notes in this course" : "No resources in this course"} />}
        </div>
      )}
    </div>
  );
}

export function CourseMaterials({ mode }: { mode: "notes" | "resources" }) {
  return (
    <>
      <PageHeader title={mode === "notes" ? "Lesson notes" : "Resources & PDFs"} subtitle={mode === "notes" ? "Written notes from your unlocked courses." : "PDFs and downloads from your unlocked courses."} />
      <RequireAuth><Inner mode={mode} /></RequireAuth>
    </>
  );
}
