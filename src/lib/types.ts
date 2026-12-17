/**
 * CARDEXIO data model adapter.
 *
 * The Android app's exact Firestore layout was not available when this website was built,
 * so every collection name lives here. If your Android app uses different names, change
 * them in ONE place (COL) and the whole website follows.
 */
export const COL = {
  users: "users",
  courses: "courses",
  categories: "categories",
  lessons: "lessons", // courses/{id}/lessons  (public lesson metadata)
  lessonContent: "lessonContent", // courses/{id}/lessonContent (PROTECTED: video, notes, resources, quiz)
  progress: "progress", // users/{uid}/progress/{courseId}
  quizResults: "quizResults", // users/{uid}/quizResults/{courseId_lessonId}
  unlocked: "unlockedCourses", // users/{uid}/unlockedCourses/{courseId}
  userNotifications: "notifications", // users/{uid}/notifications
  purchases: "purchases",
  redeemCodes: "redeemCodes",
  redemptions: "redemptions",
  announcements: "announcements",
  settings: "settings", // settings/site , settings/appUpdate
} as const;

export type Tier = "FREE" | "SHADOW PRO" | "ROYAL MEMBER";
export const TIERS: Tier[] = ["FREE", "SHADOW PRO", "ROYAL MEMBER"];

export interface UserProfile {
  id: string;
  name?: string;
  email?: string;
  phone?: string;
  photoURL?: string;
  membership?: Tier;
  membershipExpiry?: number | null;
  role?: string;
  createdAt?: unknown;
}

export interface Course {
  id: string;
  title: string;
  description?: string;
  category?: string;
  thumbnail?: string;
  banner?: string;
  price?: number | null;
  currency?: string;
  accessTier: Tier;
  outcomes?: string[];
  published?: boolean;
  lessonCount?: number;
  instructor?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Category {
  id: string;
  name: string;
  order?: number;
}

export interface LessonMeta {
  id: string;
  title: string;
  description?: string;
  order: number;
  duration?: string;
  isPreview?: boolean;
}

export interface Resource {
  title: string;
  url: string;
  type?: "pdf" | "link" | "image";
}

export interface QuizQuestion {
  question: string;
  options: string[];
  answer: number;
  explanation?: string;
}

export interface LessonContent {
  id: string;
  videoUrl?: string;
  notes?: string;
  resources?: Resource[];
  quiz?: QuizQuestion[];
}

export interface Progress {
  id: string; // courseId
  completedLessons?: string[];
  lastLessonId?: string;
  updatedAt?: { toMillis?: () => number; seconds?: number } | null;
}

export interface QuizResult {
  id: string;
  courseId: string;
  lessonId: string;
  score: number;
  total: number;
  percent: number;
  at?: { toMillis?: () => number; seconds?: number } | null;
}

export type PurchaseStatus = "pending" | "verified" | "rejected";

export interface Purchase {
  id: string;
  userId: string;
  userEmail?: string;
  userName?: string;
  type: "course" | "membership";
  courseId?: string;
  courseTitle?: string;
  tier?: Tier;
  amount?: number | null;
  currency?: string;
  transactionRef: string;
  note?: string;
  status: PurchaseStatus;
  createdAt?: { toMillis?: () => number; seconds?: number } | null;
  reviewedAt?: unknown;
  reviewNote?: string;
}

export interface RedeemCode {
  id: string;
  code: string;
  courseId: string;
  courseTitle?: string;
  active: boolean;
  singleUse: boolean;
  maxUses: number;
  usedCount: number;
  redeemedBy?: string[];
  expiresAt?: number | null; // epoch ms
  createdAt?: unknown;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  active?: boolean;
  createdAt?: { toMillis?: () => number; seconds?: number } | null;
}

export interface UserNotification {
  id: string;
  title: string;
  body?: string;
  read?: boolean;
  createdAt?: { toMillis?: () => number; seconds?: number } | null;
}

export interface SiteSettings {
  siteName?: string;
  logoUrl?: string;
  whatsapp?: string;
  supportEmail?: string;
  currency?: string;
  membershipPrices?: { shadowPro?: number | null; royalMember?: number | null };
  purchaseInstructions?: string;
  banners?: string[];
  appVersion?: string;
}

export interface AppUpdate {
  latestVersion?: string;
  minVersion?: string;
  forceUpdate?: boolean;
  downloadUrl?: string;
  notes?: string;
}

export const tsMillis = (t?: { toMillis?: () => number; seconds?: number } | null): number =>
  t?.toMillis ? t.toMillis() : t?.seconds ? t.seconds * 1000 : 0;

export const fmtDate = (t?: { toMillis?: () => number; seconds?: number } | null): string => {
  const ms = tsMillis(t);
  return ms ? new Date(ms).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) : "—";
};

export const fmtPrice = (price?: number | null, currency?: string): string =>
  price === null || price === undefined ? "Contact support" : price === 0 ? "Free" : `${currency ?? ""} ${price}`.trim();
