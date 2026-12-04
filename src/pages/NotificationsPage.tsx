import { Check } from "lucide-react";
import { useState } from "react";
import { useAppStore } from "../app/store";
import { WorkspaceLayout } from "../components/layout/WorkspaceLayout";
import { DataSourceTag } from "../components/ui/DataSourceTag";
import { EmptyStateCard } from "../components/ui/States";
import { useNotificationsQuery } from "../hooks/useActiveWorkspace";

export default function NotificationsPage() {
  useNotificationsQuery();
  const notifications = useAppStore((s) => s.notifications);
  const markNotificationRead = useAppStore((s) => s.markNotificationRead);
  const pushToast = useAppStore((s) => s.pushToast);

  const [weeklyDigest, setWeeklyDigest] = useState(true);
  const [opportunityAlerts, setOpportunityAlerts] = useState(true);

  return (
    <WorkspaceLayout
      title="Notifications & Preferences"
      breadcrumb="Workspace / Notifications"
      primaryAction={<DataSourceTag source="simulated" />}
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-[var(--sg-border)] bg-[var(--sg-surface)] p-6 lg:col-span-8">
          <h2 className="font-display text-base font-bold text-[var(--sg-text)]">Activity Feed</h2>
          {notifications.length === 0 ? (
            <div className="mt-4">
              <EmptyStateCard
                title="All caught up"
                description="Roadmap milestones, opportunity matches, and DPDP audit events appear here."
              />
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-[var(--sg-border)]">
              {notifications.map((n) => (
                <li key={n.id} className="flex items-start justify-between gap-4 py-4">
                  <div>
                    <p className="text-xs text-[var(--sg-text-muted)]">
                      {n.category.replace("_", " ")} · {new Date(n.createdAt).toLocaleDateString()} ·{" "}
                      {n.read ? "Read" : "Unread"}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[var(--sg-text)]">{n.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--sg-text-secondary)]">
                      {n.message}
                    </p>
                  </div>
                  {!n.read ? (
                    <button
                      type="button"
                      onClick={() => markNotificationRead(n.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--sg-border)] px-3 py-1.5 text-xs font-medium text-[var(--sg-text)] hover:bg-[var(--sg-surface-muted)] whitespace-nowrap"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Mark Read
                    </button>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside className="rounded-xl border border-[var(--sg-border)] bg-[var(--sg-surface)] p-6 lg:col-span-4 h-fit">
          <h2 className="font-display text-base font-bold text-[var(--sg-text)]">Channel Preferences</h2>
          <div className="mt-4 space-y-4 text-sm">
            <label className="flex items-start gap-3">
              <input
                type="checkbox"
                checked={weeklyDigest}
                onChange={(e) => {
                  setWeeklyDigest(e.target.checked);
                  pushToast({ title: "Digest preference updated", variant: "info" });
                }}
                className="mt-1 h-4 w-4"
              />
              <span>
                <strong className="block text-[var(--sg-text)]">Weekly Roadmap Digest</strong>
                <span className="text-xs text-[var(--sg-text-muted)]">
                  Summary of pending high-priority skill gaps.
                </span>
              </span>
            </label>

            <label className="flex items-start gap-3">
              <input
                type="checkbox"
                checked={opportunityAlerts}
                onChange={(e) => {
                  setOpportunityAlerts(e.target.checked);
                  pushToast({ title: "Opportunity alerts updated", variant: "info" });
                }}
                className="mt-1 h-4 w-4"
              />
              <span>
                <strong className="block text-[var(--sg-text)]">Internship Match Alerts</strong>
                <span className="text-xs text-[var(--sg-text-muted)]">
                  Notify when roles match ≥ 70% of required skills.
                </span>
              </span>
            </label>
          </div>
        </aside>
      </div>
    </WorkspaceLayout>
  );
}
