"use client";
import Link from "next/link";
import { useMemo } from "react";
import { useAuth } from "@/components/AuthProvider";
import { CourseCard, Thumb } from "@/components/CourseCard";
import { Empty, ErrorBox, ProgressBar, SkeletonGrid } from "@/components/ui";
import { tierBadgeClass } from "@/lib/access";
import { useCategories, useCourses, useMyNotifications, useMyProgress } from "@/lib/queries";
import { tsMillis } from "@/lib/types";

export default function HomePage() {
  const { user, profile, membership, settings } = useAuth();
  const { data: courses, loading, error } = useCourses();
  const cats = useCategories();
  const prog = useMyProgress();
  const notes = useMyNotifications();

  const progMap = useMemo(() => new Map(prog.data.map((p) => [p.id, p])), [prog.data]);
  const resume = useMemo(
    () =>
      prog.data
        .filter((p) => courses.some((c) => c.id === p.id))
        .sort((a, b) => tsMillis(b.updatedAt) - tsMillis(a.updatedAt))
        .slice(0, 3)
        .map((p) => ({ p, c: courses.find((c) => c.id === p.id)! })),
    [prog.data, courses],
  );
  const announcement = notes.items.find((n) => n.kind === "announcement");
  const categoryNames = useMemo(() => {
    const s = new Set<string>(cats.data.map((c) => c.name));
    courses.forEach((c) => c.category && s.add(c.category));
    return [...s].sort().slice(0, 12);
  }, [cats.data, courses]);
  const banners = settings.banners ?? [];

  return (
    <div className="space-y-8">
      <section className="card glow relative overflow-hidden p-5 sm:p-8">
        <div aria-hidden className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-royal/40 blur-3xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-soft">{user ? "Welcome back" : "Welcome"}</p>
            <h1 className="mt-1 text-2xl font-extrabold sm:text-4xl">{user ? profile?.name || user.displayName || "Hunter" : "Become a Shadow Hunter"}</h1>
            {user ? (
              <span className={`chip mt-3 ${tierBadgeClass(membership)}`}>{membership === "ROYAL MEMBER" ? "♛ " : ""}{membership}</span>
            ) : (
              <p className="mt-2 max-w-md text-sm text-white/65">Premium courses, video lessons, quizzes and certificates — synced with the CARDEXIO Android app.</p>
            )}
          </div>
          <div className="flex gap-2">
            {user ? <Link href="/courses" className="btn btn-primary">Browse courses</Link> : (<><Link href="/register" className="btn btn-primary">Get started</Link><Link href="/login" className="btn btn-ghost">Log in</Link></>)}
          </div>
        </div>
      </section>

      {announcement && (
        <Link href="/notifications" className="card block border-gold/40 p-4 text-sm">
          <span className="chip border-gold/40 bg-gold/10 text-gold">ANNOUNCEMENT</span>
          <p className="mt-2 font-semibold">{announcement.title}</p>
          <p className="line-clamp-2 text-white/60">{announcement.body}</p>
        </Link>
      )}

      {banners.length > 0 && (
        <section aria-label="Banners" className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4">
          {banners.map((b, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={b + i} src={b} alt={`Banner ${i + 1}`} loading={i ? "lazy" : "eager"} decoding="async" className="aspect-[21/9] w-[88%] shrink-0 snap-center rounded-2xl border border-line object-cover sm:w-[60%] lg:w-[45%]" />
          ))}
        </section>
      )}

      {user && resume.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-bold">Continue learning</h2>
          <div className="grid gap-3 md:grid-cols-3">
            {resume.map(({ p, c }) => {
              const total = c.lessonCount ?? 0;
              const pct = total ? Math.round(((p.completedLessons?.length ?? 0) / total) * 100) : 0;
              return (
                <Link key={c.id} href={p.lastLessonId ? `/learn/${c.id}/${p.lastLessonId}` : `/learn/${c.id}`} className="card card-hover flex gap-3 p-3">
                  <div className="h-20 w-28 shrink-0 overflow-hidden rounded-lg"><Thumb src={c.thumbnail} title={c.title} /></div>
                  <div className="min-w-0 flex-1 space-y-2"><h3 className="line-clamp-2 text-sm font-bold">{c.title}</h3><ProgressBar value={pct} /><p className="text-[11px] text-white/50">{pct}% · Resume ▶</p></div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {categoryNames.length > 0 && (
        <section>
          <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-bold">Categories</h2><Link href="/categories" className="text-xs font-semibold text-soft">See all</Link></div>
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
            {categoryNames.map((n) => <Link key={n} href={`/courses?category=${encodeURIComponent(n)}`} className="btn btn-ghost btn-sm shrink-0">{n}</Link>)}
          </div>
        </section>
      )}

      <section>
        <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-bold">Featured courses</h2><Link href="/courses" className="text-xs font-semibold text-soft">View all</Link></div>
        {error ? <ErrorBox message={error} /> : loading ? <SkeletonGrid n={4} /> : courses.length === 0 ? (
          <Empty title="No courses yet" hint="Published courses from the app or admin panel will appear here." />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {courses.slice(0, 8).map((c) => <CourseCard key={c.id} course={c} progress={user ? progMap.get(c.id) : undefined} />)}
          </div>
        )}
      </section>

      {user && membership === "FREE" && (
        <section className="card flex flex-wrap items-center justify-between gap-3 border-gold/40 p-5">
          <div><h2 className="font-bold gold-text">Unlock more with Premium</h2><p className="text-sm text-white/60">SHADOW PRO and ROYAL MEMBER open additional course tiers.</p></div>
          <Link href="/membership" className="btn btn-gold">View membership</Link>
        </section>
      )}
    </div>
  );
}
