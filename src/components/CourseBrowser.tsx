"use client";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "./AuthProvider";
import { CourseCard } from "./CourseCard";
import { Empty, ErrorBox, SkeletonGrid } from "./ui";
import { useCategories, useCourses, useMyProgress, useQueryParam } from "@/lib/queries";
import { TIERS } from "@/lib/types";

export function CourseBrowser({ autoFocus = false }: { autoFocus?: boolean }) {
  const { user } = useAuth();
  const { data: courses, loading, error } = useCourses();
  const cats = useCategories();
  const prog = useMyProgress();
  const qCat = useQueryParam("category");
  const qText = useQueryParam("q");
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [tier, setTier] = useState("");
  useEffect(() => { if (qCat) setCat(qCat); }, [qCat]);
  useEffect(() => { if (qText) setQ(qText); }, [qText]);

  const categories = useMemo(() => {
    const names = new Set<string>(cats.data.map((c) => c.name));
    courses.forEach((c) => c.category && names.add(c.category));
    return [...names].sort();
  }, [cats.data, courses]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return courses.filter(
      (c) =>
        (!cat || c.category === cat) &&
        (!tier || c.accessTier === tier) &&
        (!s || `${c.title} ${c.description ?? ""} ${c.category ?? ""}`.toLowerCase().includes(s)),
    );
  }, [courses, q, cat, tier]);

  const progMap = useMemo(() => new Map(prog.data.map((p) => [p.id, p])), [prog.data]);

  return (
    <div>
      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <input className="input" type="search" placeholder="Search courses…" value={q} onChange={(e) => setQ(e.target.value)} autoFocus={autoFocus} aria-label="Search courses" />
        <select className="input sm:w-48" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Category">
          <option value="">All categories</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select className="input sm:w-44" value={tier} onChange={(e) => setTier(e.target.value)} aria-label="Access tier">
          <option value="">All tiers</option>
          {TIERS.map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>
      {error ? <ErrorBox message={error} /> : loading ? <SkeletonGrid /> : filtered.length === 0 ? (
        <Empty title="No courses found" hint={courses.length ? "Try a different search or filter." : "No published courses yet. Courses added in the CARDEXIO app or admin panel appear here instantly."} />
      ) : (
        <>
          <p className="mb-3 text-xs text-white/50">{filtered.length} course{filtered.length === 1 ? "" : "s"}</p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((c) => <CourseCard key={c.id} course={c} progress={user ? progMap.get(c.id) : undefined} />)}
          </div>
        </>
      )}
    </div>
  );
}
