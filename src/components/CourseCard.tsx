"use client";
import Link from "next/link";
import { tierBadgeClass, canAccessCourse } from "@/lib/access";
import { fmtPrice, type Course, type Progress } from "@/lib/types";
import { useAuth } from "./AuthProvider";
import { ProgressBar } from "./ui";

export function Thumb({ src, title, className = "" }: { src?: string; title: string; className?: string }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={title} loading="lazy" decoding="async" className={`h-full w-full object-cover ${className}`} />
  ) : (
    <div className={`flex h-full w-full items-center justify-center bg-gradient-to-br from-royal/60 via-panel2 to-ink ${className}`}>
      <span className="brand-font px-3 text-center text-sm violet-text">{title.slice(0, 22)}</span>
    </div>
  );
}

export function CourseCard({ course, progress, lessonTotal }: { course: Course; progress?: Progress; lessonTotal?: number }) {
  const { membership, unlocked, isAdmin } = useAuth();
  const open = canAccessCourse(course, membership, unlocked, isAdmin);
  const total = lessonTotal ?? course.lessonCount ?? 0;
  const done = progress?.completedLessons?.length ?? 0;
  const pct = total ? Math.round((Math.min(done, total) / total) * 100) : 0;
  return (
    <Link href={`/courses/${course.id}`} className="card card-hover fade-up group flex flex-col overflow-hidden">
      <div className="relative aspect-video overflow-hidden bg-panel2">
        <Thumb src={course.thumbnail} title={course.title} className="transition-transform duration-500 group-hover:scale-105" />
        <span className={`chip absolute left-2 top-2 backdrop-blur ${tierBadgeClass(course.accessTier)}`}>{course.accessTier}</span>
        {!open && <span className="absolute right-2 top-2 rounded-full bg-black/70 px-2 py-1 text-xs" aria-label="Locked">🔒</span>}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3.5">
        {course.category && <span className="text-[11px] font-semibold uppercase tracking-wider text-soft">{course.category}</span>}
        <h3 className="line-clamp-2 font-bold leading-snug">{course.title}</h3>
        <div className="mt-auto flex items-center justify-between pt-1 text-xs text-white/60">
          <span>{total} lesson{total === 1 ? "" : "s"}</span>
          {!open && <span className="font-semibold text-gold">{fmtPrice(course.price, course.currency)}</span>}
        </div>
        {progress && total > 0 && (
          <div className="space-y-1"><ProgressBar value={pct} /><span className="text-[11px] text-white/50">{pct}% complete</span></div>
        )}
      </div>
    </Link>
  );
}
