"use client";
import Link from "next/link";
import { useMemo } from "react";
import { Empty, ErrorBox, PageHeader, SkeletonGrid } from "@/components/ui";
import { useCategories, useCourses } from "@/lib/queries";

export default function CategoriesPage() {
  const cats = useCategories();
  const { data: courses, loading, error } = useCourses();

  const list = useMemo(() => {
    const m = new Map<string, number>();
    cats.data.forEach((c) => m.set(c.name, 0));
    courses.forEach((c) => { if (c.category) m.set(c.category, (m.get(c.category) ?? 0) + 1); });
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [cats.data, courses]);

  return (
    <>
      <PageHeader title="Categories" subtitle="Browse courses by topic." />
      {error ? <ErrorBox message={error} /> : loading ? <SkeletonGrid n={6} /> : list.length === 0 ? (
        <Empty title="No categories yet" hint="Categories appear automatically from your courses." />
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {list.map(([name, n]) => (
            <Link key={name} href={`/courses?category=${encodeURIComponent(name)}`} className="card card-hover fade-up flex min-h-32 flex-col justify-between p-4">
              <span className="text-2xl" aria-hidden>🗡️</span>
              <div><h3 className="font-bold">{name}</h3><p className="text-xs text-white/55">{n} course{n === 1 ? "" : "s"}</p></div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
