import type { Course, Tier } from "./types";

export const tierRank: Record<Tier, number> = { FREE: 0, "SHADOW PRO": 1, "ROYAL MEMBER": 2 };

export const normalizeTier = (t?: string | null): Tier => {
  const v = (t ?? "").toUpperCase().replace(/[_-]/g, " ").trim();
  if (v === "ROYAL MEMBER" || v === "ROYAL") return "ROYAL MEMBER";
  if (v === "SHADOW PRO" || v === "PRO") return "SHADOW PRO";
  return "FREE";
};

export function membershipActive(membership?: string | null, expiry?: number | null): Tier {
  const tier = normalizeTier(membership);
  if (tier !== "FREE" && expiry && expiry < Date.now()) return "FREE";
  return tier;
}

/**
 * UI-side access decision. The AUTHORITATIVE check is in firestore.rules
 * (lessonContent is only readable when the same rule passes), so hiding a button
 * is never the only protection.
 */
export function canAccessCourse(
  course: Pick<Course, "id" | "accessTier">,
  membership: Tier,
  unlocked: Set<string>,
  isAdmin = false,
): boolean {
  if (isAdmin) return true;
  if (unlocked.has(course.id)) return true;
  return tierRank[membership] >= tierRank[normalizeTier(course.accessTier)];
}

export const tierBadgeClass = (t: Tier) =>
  t === "ROYAL MEMBER"
    ? "bg-gold/15 text-gold border-gold/40"
    : t === "SHADOW PRO"
      ? "bg-bright/15 text-soft border-bright/40"
      : "bg-white/5 text-white/70 border-white/15";

export const statusStyle: Record<"pending" | "verified" | "rejected", string> = {
  pending: "border-gold/40 bg-gold/10 text-gold",
  verified: "border-emerald-400/40 bg-emerald-500/10 text-emerald-300",
  rejected: "border-red-400/40 bg-red-500/10 text-red-300",
};
