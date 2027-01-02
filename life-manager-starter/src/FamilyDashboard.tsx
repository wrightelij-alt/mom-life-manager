import { useCallback, useEffect, useState } from "react";
import type { User } from "firebase/auth";
import { db } from "./firebase";
import { createRecordsRepository, type StoredRecord } from "./recordsRepository";
import { familySpecs, type FamilyKind } from "./FamilyStudio";
import { More } from "./calm";
import "./family-dashboard.css";

const groups = [
  {
    title: "People & connection",
    pages: ["child-profiles", "husband-hub", "family-meetings"],
  },
  {
    title: "Shared responsibilities",
    pages: ["chores", "allowance-and-rewards"],
  },
  {
    title: "Memories & celebrations",
    pages: ["family-traditions", "gift-planner", "family-activities"],
  },
] as const;

export function familyDashboardCount(rows: StoredRecord[], kind: FamilyKind) {
  return rows.filter(
    (r) => r.workspaceId === "personal" && r.moduleId === `family-${kind}`,
  ).length;
}
export function familyDashboardTotal(rows: StoredRecord[]) {
  return groups.reduce(
    (sum, group) =>
      sum +
      group.pages.reduce(
        (n, id) => n + familyDashboardCount(rows, id as FamilyKind),
        0,
      ),
    0,
  );
}
export function familyPendingFollowups(rows: StoredRecord[]) {
  return rows.filter(
    (r) =>
      r.workspaceId === "personal" &&
      r.moduleId === "family-family-meetings" &&
      r.values.stage !== "followed up",
  );
}
export function familyOpenFollowupTasks(rows: StoredRecord[]) {
  const meetingIds = new Set(
    rows
      .filter(
        (r) =>
          r.workspaceId === "personal" &&
          r.moduleId === "family-family-meetings",
      )
      .map((r) => r.id),
  );
  return rows.filter(
    (r) =>
      r.workspaceId === "personal" &&
      r.moduleId === "tasks" &&
      r.values.completed !== "true" &&
      typeof r.values.sourceMeetingId === "string" &&
      meetingIds.has(r.values.sourceMeetingId),
  ).length;
}

export function FamilyDashboard({
  user,
  onNavigate,
}: {
  user: User;
  onNavigate: (page: string) => void;
}) {
  const [rows, setRows] = useState<StoredRecord[]>([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  const refresh = useCallback(async () => {
    if (!db) {
      setError("Database unavailable.");
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      setRows(
        (await createRecordsRepository(db, user.uid).list()).filter(
          (r) => r.workspaceId === "personal",
        ),
      );
      setError("");
    } catch {
      setError("Could not load family overview.");
    } finally {
      setLoading(false);
    }
  }, [user.uid]);
  useEffect(() => {
    void refresh();
  }, [refresh]);

  const count = familyDashboardTotal(rows);
  const followups = familyPendingFollowups(rows);
  const openTasks = familyOpenFollowupTasks(rows);
  const groupTotal = (pages: readonly string[]) =>
    pages.reduce(
      (n, id) => n + familyDashboardCount(rows, id as FamilyKind),
      0,
    );

  return (
    <section className="family-dashboard">
      <header>
        <p className="eyebrow">Family · connected overview</p>
        <h1>Family Constellation</h1>
        <p>
          Find shared responsibilities, important conversations, and traditions
          in one place without displaying private notes on the dashboard.
        </p>
      </header>
      <div
        className={
          "family-dashboard-heart" +
          (followups.length || openTasks ? " has-attention" : "")
        }
        role="status"
        aria-live="polite"
      >
        <span className="heart-aura" aria-hidden="true" />
        <span className="heart-orbit" aria-hidden="true">
          {groups
            .flatMap((group) => group.pages)
            .map((id, i, all) => {
              const angle = (i / all.length) * Math.PI * 2 - Math.PI / 2;
              return (
                <i
                  key={id}
                  data-filled={
                    !loading &&
                    familyDashboardCount(rows, id as FamilyKind) > 0
                      ? "true"
                      : "false"
                  }
                  style={{
                    left: `${50 + 45 * Math.cos(angle)}%`,
                    top: `${50 + 45 * Math.sin(angle)}%`,
                  }}
                />
              );
            })}
        </span>
        <strong>{loading ? "…" : count}</strong>
        <span className="heart-label">saved family entries</span>
        <p>Choose a part of family life to open its own workspace.</p>
        <svg
          className="heart-trace"
          viewBox="0 0 180 30"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M2 17 H48 L56 6 L64 25 L72 11 L79 17 H112 L120 9 L127 22 L134 17 H178" />
        </svg>
      </div>
      <section
        className="family-dashboard-followups"
        aria-label="Family coordination"
      >
        <h2>Conversations into action</h2>
        <p role="status" aria-live="polite">
          {loading
            ? "Loading…"
            : `${followups.length} meeting ${followups.length === 1 ? "topic" : "topics"} still open · ${openTasks} linked ${openTasks === 1 ? "task" : "tasks"} awaiting completion`}
        </p>
        <div className="family-meeting-actions">
          <button
            type="button"
            onClick={() => onNavigate("family-family-meetings")}
          >
            Review meeting follow-ups →
          </button>
        </div>
        <More title="More family links" hint="Tasks, routines and calendar">
          <div className="family-meeting-actions">
            <button type="button" onClick={() => onNavigate("tasks")}>
              Open Task Manager →
            </button>
            <button type="button" onClick={() => onNavigate("planning-routines")}>
              Open routines →
            </button>
            <button type="button" onClick={() => onNavigate("master-calendar")}>
              Open family calendar →
            </button>
          </div>
        </More>
      </section>
      <div className="family-dashboard-path">
        {groups.map((group) => (
          <More
            key={group.title}
            title={group.title}
            hint={`${group.pages.length} pages · ${loading ? "…" : groupTotal(group.pages)} entries`}
            className="family-group"
          >
            {group.pages.map((id) => {
              const spec = familySpecs[id as FamilyKind];
              return (
                <button
                  type="button"
                  key={id}
                  onClick={() => onNavigate("family-" + id)}
                >
                  <strong>{spec.title} ↗</strong>
                  <small>
                    {loading
                      ? "Loading…"
                      : `${familyDashboardCount(rows, id as FamilyKind)} saved entries`}
                  </small>
                </button>
              );
            })}
          </More>
        ))}
      </div>
      {error && <p role="alert">{error}</p>}
      <p className="warning">
        Owner-only family records. No shared accounts or private profile details
        are exposed here.
      </p>
    </section>
  );
}
