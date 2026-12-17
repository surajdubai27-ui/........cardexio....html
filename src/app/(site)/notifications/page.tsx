"use client";
import { useAuth } from "@/components/AuthProvider";
import { Empty, ErrorBox, PageHeader, Spinner } from "@/components/ui";
import { markNotificationRead } from "@/lib/data";
import { useMyNotifications } from "@/lib/queries";
import { fmtDate } from "@/lib/types";

export default function NotificationsPage() {
  const { user } = useAuth();
  const { items, loading, error } = useMyNotifications();
  return (
    <>
      <PageHeader title="Notifications" subtitle="Announcements and updates about your purchases." />
      {error && error !== "permission-denied" ? <ErrorBox message={error} /> : loading ? <Spinner /> : items.length === 0 ? <Empty title="You're all caught up" /> : (
        <ul className="mx-auto max-w-2xl space-y-3">
          {items.map((n) => (
            <li key={`${n.kind}-${n.id}`} className={`card p-4 ${!n.read ? "border-bright/60" : ""}`}>
              <div className="flex items-start justify-between gap-2">
                <div>{n.kind === "announcement" && <span className="chip mb-1 border-gold/40 text-gold">ANNOUNCEMENT</span>}<h3 className="font-bold">{n.title}</h3></div>
                <span className="shrink-0 text-xs text-white/45">{fmtDate(n.createdAt)}</span>
              </div>
              {n.body && <p className="mt-1 text-sm text-white/70">{n.body}</p>}
              {n.kind === "personal" && !n.read && user && <button className="btn btn-ghost btn-sm mt-2" onClick={() => markNotificationRead(user.uid, n.id)}>Mark as read</button>}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
