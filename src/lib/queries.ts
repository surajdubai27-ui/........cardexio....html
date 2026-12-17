"use client";
import { useEffect, useMemo, useState } from "react";
import { collection, doc, orderBy, query } from "firebase/firestore";
import { useCollection, useDocument } from "./hooks";
import { useAuth } from "@/components/AuthProvider";
import { COL, type Announcement, type Category, type Course, type LessonContent, type LessonMeta, type Progress, type QuizResult, type Purchase, type UserNotification } from "./types";
import { normalizeTier } from "./access";

export function useCourses(includeDrafts = false) {
  const r = useCollection<Omit<Course, "id">>((db) => collection(db, COL.courses), "courses");
  const data = useMemo(
    () =>
      r.data
        .map((c) => ({ ...c, accessTier: normalizeTier(c.accessTier) }) as Course)
        .filter((c) => includeDrafts || c.published !== false)
        .sort((a, b) => (a.title ?? "").localeCompare(b.title ?? "")),
    [r.data, includeDrafts],
  );
  return { ...r, data };
}

export function useCourse(id?: string) {
  const r = useDocument<Omit<Course, "id">>((db) => (id ? doc(db, COL.courses, id) : null), id ? `course:${id}` : null);
  const data = useMemo(() => (r.data ? ({ ...r.data, accessTier: normalizeTier(r.data.accessTier) } as Course) : null), [r.data]);
  return { ...r, data };
}

export function useCategories() {
  return useCollection<Omit<Category, "id">>((db) => collection(db, COL.categories), "categories");
}

export function useLessons(courseId?: string) {
  const r = useCollection<Omit<LessonMeta, "id">>(
    (db) => (courseId ? collection(db, COL.courses, courseId, COL.lessons) : null),
    courseId ? `lessons:${courseId}` : null,
  );
  const data = useMemo(() => [...r.data].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)) as LessonMeta[], [r.data]);
  return { ...r, data };
}

export function useLessonContent(courseId?: string, lessonId?: string, enabled = true) {
  return useDocument<Omit<LessonContent, "id">>(
    (db) => (courseId && lessonId && enabled ? doc(db, COL.courses, courseId, COL.lessonContent, lessonId) : null),
    courseId && lessonId && enabled ? `content:${courseId}:${lessonId}` : null,
  );
}

export function useAllLessonContent(courseId?: string, enabled = true) {
  return useCollection<Omit<LessonContent, "id">>(
    (db) => (courseId && enabled ? collection(db, COL.courses, courseId, COL.lessonContent) : null),
    courseId && enabled ? `contents:${courseId}` : null,
  );
}

export function useMyProgress() {
  const { user } = useAuth();
  return useCollection<Omit<Progress, "id">>((db) => (user ? collection(db, COL.users, user.uid, COL.progress) : null), user ? `prog:${user.uid}` : null);
}

export function useMyQuizResults() {
  const { user } = useAuth();
  return useCollection<Omit<QuizResult, "id">>((db) => (user ? collection(db, COL.users, user.uid, COL.quizResults) : null), user ? `qr:${user.uid}` : null);
}

export function useMyPurchases() {
  const { user } = useAuth();
  const r = useCollection<Omit<Purchase, "id">>(
    (db) => (user ? query(collection(db, COL.purchases), (require_where(user.uid))) : null),
    user ? `purch:${user.uid}` : null,
  );
  const data = useMemo(() => [...r.data].sort((a, b) => ms(b.createdAt) - ms(a.createdAt)) as Purchase[], [r.data]);
  return { ...r, data };
}

import { where } from "firebase/firestore";
const require_where = (uid: string) => where("userId", "==", uid);
const ms = (t?: { toMillis?: () => number; seconds?: number } | null) => (t?.toMillis ? t.toMillis() : (t?.seconds ?? 0) * 1000);

export function useMyNotifications() {
  const { user } = useAuth();
  const mine = useCollection<Omit<UserNotification, "id">>(
    (db) => (user ? collection(db, COL.users, user.uid, COL.userNotifications) : null),
    user ? `notif:${user.uid}` : null,
  );
  const ann = useCollection<Omit<Announcement, "id">>((db) => query(collection(db, COL.announcements), orderBy("createdAt", "desc")), "announcements");
  const items = useMemo(() => {
    const a = ann.data.filter((x) => x.active !== false).map((x) => ({ ...x, kind: "announcement" as const, read: true }));
    const m = mine.data.map((x) => ({ ...x, kind: "personal" as const }));
    return [...m, ...a].sort((x, y) => ms(y.createdAt) - ms(x.createdAt));
  }, [mine.data, ann.data]);
  return { items, loading: mine.loading || ann.loading, error: mine.error ?? ann.error, unread: mine.data.filter((n) => !n.read).length };
}

/** Reads one query-string parameter on the client without requiring a Suspense boundary. */
export function useQueryParam(name: string) {
  const [v, setV] = useState("");
  useEffect(() => {
    setV(new URLSearchParams(window.location.search).get(name) ?? "");
  }, [name]);
  return v;
}
