import {
  addDoc, arrayRemove, arrayUnion, collection, deleteDoc, doc, getCountFromServer, getDocs, getDoc, increment,
  orderBy, query, runTransaction, serverTimestamp, setDoc, updateDoc, writeBatch,
} from "firebase/firestore";
import { getFirebase } from "./firebase/config";
import { COL, type Course, type LessonContent, type LessonMeta, type Purchase, type Tier } from "./types";

const fb = () => getFirebase();

/* ---------------- Student ---------------- */

export async function setLessonCompleted(uid: string, courseId: string, lessonId: string, completed: boolean) {
  const ref = doc(fb().db, COL.users, uid, COL.progress, courseId);
  await setDoc(
    ref,
    {
      completedLessons: completed ? arrayUnion(lessonId) : arrayRemove(lessonId),
      lastLessonId: lessonId,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
}

export async function touchLastLesson(uid: string, courseId: string, lessonId: string) {
  await setDoc(doc(fb().db, COL.users, uid, COL.progress, courseId), { lastLessonId: lessonId, updatedAt: serverTimestamp() }, { merge: true });
}

export async function saveQuizResult(uid: string, courseId: string, lessonId: string, score: number, total: number) {
  await setDoc(doc(fb().db, COL.users, uid, COL.quizResults, `${courseId}_${lessonId}`), {
    courseId, lessonId, score, total, percent: total ? Math.round((score / total) * 100) : 0, at: serverTimestamp(),
  });
}

export async function submitPurchaseRequest(p: {
  uid: string; email?: string; name?: string; type: "course" | "membership";
  course?: Course; tier?: Tier; amount?: number | null; currency?: string; transactionRef: string; note?: string;
}) {
  const data: Record<string, unknown> = {
    userId: p.uid, userEmail: p.email ?? "", userName: p.name ?? "", type: p.type,
    amount: p.amount ?? null, currency: p.currency ?? "", transactionRef: p.transactionRef.trim(), note: p.note?.trim() ?? "",
    status: "pending", createdAt: serverTimestamp(),
  };
  if (p.type === "course" && p.course) { data.courseId = p.course.id; data.courseTitle = p.course.title; }
  if (p.type === "membership" && p.tier) data.tier = p.tier;
  await addDoc(collection(fb().db, COL.purchases), data);
}

export type RedeemResult = { courseId: string; courseTitle?: string };

/** Atomic redeem. Firestore rules re-validate every field server-side. */
export async function redeemCode(uid: string, rawCode: string): Promise<RedeemResult> {
  const code = rawCode.trim().toUpperCase();
  if (!/^[A-Z0-9-]{4,40}$/.test(code)) throw new Error("Enter a valid code.");
  const { db } = fb();
  const codeRef = doc(db, COL.redeemCodes, code);
  return runTransaction(db, async (tx) => {
    const snap = await tx.get(codeRef);
    if (!snap.exists()) throw new Error("This code does not exist.");
    const c = snap.data();
    if (!c.active) throw new Error("This code is no longer active.");
    if (c.expiresAt && c.expiresAt < Date.now()) throw new Error("This code has expired.");
    if ((c.redeemedBy ?? []).includes(uid)) throw new Error("You have already redeemed this code.");
    const max = c.singleUse ? 1 : c.maxUses || 1;
    if ((c.usedCount ?? 0) >= max) throw new Error("This code has already been used.");
    tx.update(codeRef, { usedCount: increment(1), redeemedBy: arrayUnion(uid) });
    tx.set(doc(db, COL.users, uid, COL.unlocked, c.courseId), { source: "redeem", code, courseId: c.courseId, at: serverTimestamp() });
    tx.set(doc(collection(db, COL.redemptions)), { code, userId: uid, courseId: c.courseId, at: serverTimestamp() });
    return { courseId: c.courseId as string, courseTitle: c.courseTitle as string | undefined };
  });
}

export async function updateOwnProfile(uid: string, data: { name?: string; phone?: string; photoURL?: string }) {
  await updateDoc(doc(fb().db, COL.users, uid), { ...data, updatedAt: serverTimestamp() });
}

export async function markNotificationRead(uid: string, id: string) {
  await updateDoc(doc(fb().db, COL.users, uid, COL.userNotifications, id), { read: true });
}

/* ---------------- Admin ---------------- */

const stripUndefined = <T extends object>(o: T) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));

export async function saveCourse(id: string | null, data: Omit<Course, "id">) {
  const { db } = fb();
  const payload = stripUndefined({ ...data, updatedAt: serverTimestamp() });
  if (id) {
    await setDoc(doc(db, COL.courses, id), payload, { merge: true });
    return id;
  }
  const ref = await addDoc(collection(db, COL.courses), { ...payload, lessonCount: 0, createdAt: serverTimestamp() });
  return ref.id;
}

export async function deleteCourseCascade(id: string) {
  const { db } = fb();
  for (const sub of [COL.lessons, COL.lessonContent]) {
    const snap = await getDocs(collection(db, COL.courses, id, sub));
    for (let i = 0; i < snap.docs.length; i += 400) {
      const b = writeBatch(db);
      snap.docs.slice(i, i + 400).forEach((d) => b.delete(d.ref));
      await b.commit();
    }
  }
  await deleteDoc(doc(db, COL.courses, id));
}

async function recount(courseId: string) {
  const { db } = fb();
  const n = (await getCountFromServer(collection(db, COL.courses, courseId, COL.lessons))).data().count;
  await updateDoc(doc(db, COL.courses, courseId), { lessonCount: n, updatedAt: serverTimestamp() });
}

export async function saveLesson(courseId: string, lessonId: string | null, meta: Omit<LessonMeta, "id">, content: Omit<LessonContent, "id">) {
  const { db } = fb();
  const id = lessonId ?? doc(collection(db, COL.courses, courseId, COL.lessons)).id;
  const b = writeBatch(db);
  b.set(doc(db, COL.courses, courseId, COL.lessons, id), stripUndefined(meta), { merge: true });
  b.set(doc(db, COL.courses, courseId, COL.lessonContent, id), stripUndefined(content), { merge: true });
  await b.commit();
  await recount(courseId);
  return id;
}

export async function deleteLesson(courseId: string, lessonId: string) {
  const { db } = fb();
  const b = writeBatch(db);
  b.delete(doc(db, COL.courses, courseId, COL.lessons, lessonId));
  b.delete(doc(db, COL.courses, courseId, COL.lessonContent, lessonId));
  await b.commit();
  await recount(courseId);
}

export async function reviewPurchase(p: Purchase, decision: "verified" | "rejected", reviewerUid: string, reviewNote = "") {
  const { db } = fb();
  const b = writeBatch(db);
  b.update(doc(db, COL.purchases, p.id), { status: decision, reviewedAt: serverTimestamp(), reviewedBy: reviewerUid, reviewNote });
  if (decision === "verified") {
    if (p.type === "course" && p.courseId) {
      b.set(doc(db, COL.users, p.userId, COL.unlocked, p.courseId), { source: "purchase", purchaseId: p.id, courseId: p.courseId, at: serverTimestamp() });
    } else if (p.type === "membership" && p.tier) {
      b.update(doc(db, COL.users, p.userId), { membership: p.tier, updatedAt: serverTimestamp() });
    }
  }
  b.set(doc(collection(db, COL.users, p.userId, COL.userNotifications)), {
    title: decision === "verified" ? "Purchase verified" : "Purchase rejected",
    body:
      decision === "verified"
        ? `Your purchase of ${p.courseTitle ?? p.tier ?? "your item"} was verified and is now unlocked.`
        : `Your purchase request for ${p.courseTitle ?? p.tier ?? "your item"} was rejected.${reviewNote ? " " + reviewNote : ""}`,
    read: false, createdAt: serverTimestamp(),
  });
  await b.commit();
}

export async function setUserMembership(uid: string, tier: Tier, expiry?: number | null) {
  await updateDoc(doc(fb().db, COL.users, uid), { membership: tier, membershipExpiry: expiry ?? null, updatedAt: serverTimestamp() });
}

export async function grantCourse(uid: string, courseId: string) {
  await setDoc(doc(fb().db, COL.users, uid, COL.unlocked, courseId), { source: "admin", courseId, at: serverTimestamp() });
}
export async function revokeCourse(uid: string, courseId: string) {
  await deleteDoc(doc(fb().db, COL.users, uid, COL.unlocked, courseId));
}

export async function createRedeemCode(d: { code: string; course: Course; expiresAt: number | null; singleUse: boolean; maxUses: number }) {
  const { db } = fb();
  const code = d.code.trim().toUpperCase();
  const ref = doc(db, COL.redeemCodes, code);
  if ((await getDoc(ref)).exists()) throw new Error(`Code ${code} already exists.`);
  await setDoc(ref, {
    code, courseId: d.course.id, courseTitle: d.course.title, active: true, singleUse: d.singleUse,
    maxUses: d.singleUse ? 1 : d.maxUses, usedCount: 0, redeemedBy: [], expiresAt: d.expiresAt, createdAt: serverTimestamp(),
  });
}

export const generateCode = () => {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint32Array(12);
  crypto.getRandomValues(bytes);
  const s = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
  return `CDX-${s.slice(0, 4)}-${s.slice(4, 8)}-${s.slice(8, 12)}`;
};

export async function saveSettingsDoc(name: "site" | "appUpdate", data: object) {
  await setDoc(doc(fb().db, COL.settings, name), { ...data, updatedAt: serverTimestamp() }, { merge: true });
}

export async function addAnnouncement(title: string, body: string) {
  await addDoc(collection(fb().db, COL.announcements), { title, body, active: true, createdAt: serverTimestamp() });
}

export async function countOf(name: string, ...constraints: never[]) {
  void constraints;
  return (await getCountFromServer(collection(fb().db, name))).data().count;
}

export async function listAll<T>(name: string, orderField?: string) {
  const c = collection(fb().db, name);
  const snap = await getDocs(orderField ? query(c, orderBy(orderField, "desc")) : c);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as T) }));
}
