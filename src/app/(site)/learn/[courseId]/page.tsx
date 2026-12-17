"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Empty, RequireAuth, Spinner } from "@/components/ui";
import { useLessons, useMyProgress } from "@/lib/queries";

function Redirector() {
  const { courseId } = useParams<{ courseId: string }>();
  const router = useRouter();
  const lessons = useLessons(courseId);
  const prog = useMyProgress();
  useEffect(() => {
    if (lessons.loading || prog.loading) return;
    const last = prog.data.find((p) => p.id === courseId)?.lastLessonId;
    const target = lessons.data.find((l) => l.id === last) ?? lessons.data[0];
    if (target) router.replace(`/learn/${courseId}/${target.id}`);
  }, [lessons.loading, prog.loading, lessons.data, prog.data, courseId, router]);
  if (lessons.loading || prog.loading || lessons.data.length) return <Spinner label="Opening lesson…" />;
  return <Empty title="No lessons yet" action={<Link href={`/courses/${courseId}`} className="btn btn-primary">Back to course</Link>} />;
}

export default function LearnIndex() {
  return <RequireAuth><Redirector /></RequireAuth>;
}
