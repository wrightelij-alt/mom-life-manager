import { useCallback, useEffect, useState, type CSSProperties } from "react";
import type { User } from "firebase/auth";
import { db } from "./firebase";
import {
  createRecordsRepository,
  type StoredRecord,
} from "./recordsRepository";
import { completeTaskTransaction } from "./completeTaskTransaction";
import { Button, StateMessage } from "./ui";
import { TodayFocus } from "./TodayFocus";
import { DashboardJumpLink, dashboardDestinations } from "./DashboardJumpLinks";
import { TodaySectionShortcuts } from "./TodaySectionShortcuts";
import { TodayActionSummary } from "./TodayActionSummary";
import { TodayHorizon } from "./TodayHorizon";
import { TodayKitchenGlance } from "./TodayKitchenGlance";
import { TodayBrainDump } from "./TodayBrainDump";
import { FocusCompanion } from "./FocusCompanion";
import { QuickWins } from "./QuickWins";
import { WelcomeBack } from "./WelcomeBack";
import "./today-dashboard-soft.css";
import "./today-progressive.css";
import "./welcome-back.css";
function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export function TodayDashboard({
  user,
  onNavigate,
}: {
  user: User;
  onNavigate?: (page: string) => void;
}) {
  const [records, setRecords] = useState<StoredRecord[]>([]),
    [loading, setLoading] = useState(true),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [lowEnergy, setLowEnergy] = useState(false);
  // Initial loading has a placeholder. Subsequent refreshes update data in place,
  // keeping the focus selection, drafts and expanded native details mounted.
  const refresh = useCallback(async () => {
    setError("");
    if (!db) {
      setError("Database is not configured.");
      setLoading(false);
      return;
    }
    try {
      const rows = await createRecordsRepository(db, user.uid).list();
      setRecords(
        rows.filter(
          (r) =>
            r.workspaceId === "personal" &&
            r.values &&
            typeof r.values === "object",
        ),
      );
    } catch {
      setError(
        "Dashboard data could not be loaded. Check your connection and permissions.",
      );
    } finally {
      setLoading(false);
    }
  }, [user.uid]);
  useEffect(() => {
    setLoading(true);
    setRecords([]);
    void refresh();
  }, [refresh]);
  const day = todayKey(),
    tasks = records.filter((r) => r.moduleId === "tasks");
  const completedTasks = tasks.filter(
    (r) => r.values.completed === "true",
  ).length;
  const openTasks = tasks.length - completedTasks;
  const dueToday = tasks.filter(
    (r) => r.values.dueDate === day && r.values.completed !== "true",
  ).length;
  const highPriority = tasks.filter(
    (r) => r.values.priority === "high" && r.values.completed !== "true",
  ).length;
  const donePercent = tasks.length
    ? Math.round((completedTasks / tasks.length) * 100)
    : 0;
  const groups = [
    {
      title: "Meals" as const,
      label: "Kitchen",
      items: records.filter(
        (r) => r.moduleId === "meals" && r.values.dueDate === day,
      ),
      render: (r: StoredRecord) =>
        `${r.values.slot || "Meal"}: ${r.values.title}`,
    },
    {
      title: "Home care" as const,
      label: "Home",
      items: records.filter(
        (r) => r.moduleId === "household" && r.values.dueDate === day,
      ),
      render: (r: StoredRecord) => r.values.title,
    },
    {
      title: "Movement" as const,
      label: "Wellness",
      items: records.filter(
        (r) => r.moduleId === "exercise" && r.values.dueDate === day,
      ),
      render: (r: StoredRecord) =>
        `${r.values.title} · ${r.values.minutes || "?"} minutes`,
    },
  ];
  async function toggle(task: StoredRecord) {
    if (!db || busy) return;
    setBusy(true);
    setError("");
    try {
      let stale = false;
      if (task.values.completed === "true") {
        await createRecordsRepository(db, user.uid).update(task.id, {
          ...task.values,
          completed: "false",
        });
      } else {
        const updated = await completeTaskTransaction(
          db,
          user.uid,
          task.id,
          task.values.dueDate || "",
        );
        stale = !updated;
      }
      await refresh();
      if (stale)
        setError("This task changed elsewhere. The latest version was loaded.");
    } catch {
      setError("Could not update this task. Try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="today-dashboard" aria-labelledby="today-title">
      <header className="page-heading">
        <div>
          <p className="eyebrow">Personal workspace</p>
          <h1 id="today-title">Today</h1>
          <time dateTime={day}>
            {new Intl.DateTimeFormat(undefined, {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            }).format(new Date())}
          </time>
        </div>
        <Button
          className="page-heading__action"
          variant="quiet"
          onClick={() => void refresh()}
          disabled={loading || busy}
        >
          Refresh dashboard
        </Button>
      </header>
      <div className="today-energy-switch">
        <button
          type="button"
          aria-pressed={lowEnergy}
          onClick={() => setLowEnergy((v) => !v)}
        >
          {lowEnergy ? "Show my full day" : "I need a simpler view"}
        </button>
        {lowEnergy && (
          <p role="status">
            Only your focus and a few unfinished tasks are shown. Nothing was
            changed or removed.
          </p>
        )}
      </div>
      {loading ? (
        <StateMessage kind="loading" title="Getting things ready">
          Loading your day...
        </StateMessage>
      ) : error && !records.length ? (
        <StateMessage kind="error" title="Your dashboard is unavailable">
          {error}
        </StateMessage>
      ) : (
        <>
          {!lowEnergy && (
            <WelcomeBack
              user={user}
              records={records}
              onNavigate={onNavigate}
            />
          )}
          <div className="today-primary-focus">
            <p className="eyebrow">Right now</p>
            {!lowEnergy && (
              <div
                className="today-day-dial"
                role="group"
                aria-label="Day progress"
              >
                <div
                  className="today-day-dial__ring"
                  style={
                    {
                      "--today-done": `${donePercent * 3.6}deg`,
                    } as CSSProperties
                  }
                  aria-hidden="true"
                >
                  <span>
                    <strong>
                      {completedTasks}/{tasks.length}
                    </strong>
                    <small>tasks done</small>
                  </span>
                </div>
                <div className="today-day-dial__text">
                  <p className="eyebrow">Today at a glance</p>
                  <strong>
                    {tasks.length
                      ? openTasks
                        ? `${openTasks} open ${openTasks === 1 ? "task" : "tasks"}`
                        : "Every task is complete."
                      : "A clear page for today."}
                  </strong>
                  <p>
                    <span>{dueToday} due today</span>
                    <span>{highPriority} high priority</span>
                    <span>{completedTasks} done</span>
                  </p>
                </div>
              </div>
            )}
            {!lowEnergy && (
              <TodayFocus
                tasks={tasks}
                day={day}
                onToggle={(task) => void toggle(task)}
                busy={busy || loading}
              />
            )}
            <FocusCompanion
              user={user}
              records={records}
              onChanged={refresh}
              onNavigate={onNavigate}
            />
            <QuickWins user={user} records={records} onNavigate={onNavigate} />
          </div>
          {lowEnergy ? (
            <section
              className="today-low-energy"
              aria-label="A few manageable choices"
            >
              <h2>Just a few possibilities</h2>
              <p>
                You can choose one, or leave them for later. No new deadlines.
              </p>
              {tasks.filter((r) => r.values.completed !== "true").length ? (
                <ul>
                  {tasks
                    .filter((r) => r.values.completed !== "true")
                    .slice(0, 3)
                    .map((r) => (
                      <li key={r.id}>{r.values.title}</li>
                    ))}
                </ul>
              ) : (
                <p>No unfinished tasks in your list.</p>
              )}
              <button
                type="button"
                disabled={!onNavigate}
                onClick={() => onNavigate?.("tasks")}
              >
                Open Task Manager
              </button>
            </section>
          ) : (
            <>
              <details className="today-progressive" open>
                <summary>
                  <strong>Coming up</strong>
                  <span>Schedules, responsibilities and tomorrow</span>
                </summary>
                <TodayActionSummary
                  records={records}
                  day={day}
                  onNavigate={onNavigate}
                />
                <TodayHorizon records={records} onNavigate={onNavigate} />
              </details>
              <details className="today-progressive">
                <summary>
                  <strong>Capture and sort thoughts</strong>
                  <span>Quick notes and unfinished work</span>
                </summary>
                <TodayBrainDump
                  user={user}
                  records={records}
                  onChanged={refresh}
                  onNavigate={onNavigate}
                />
              </details>
              <details className="today-progressive">
                <summary>
                  <strong>Meals, home and more</strong>
                  <span>Supporting details and section shortcuts</span>
                </summary>
                <div className="today-dashboard-task-link">
                  <DashboardJumpLink
                    destination={dashboardDestinations.Tasks}
                    onNavigate={onNavigate}
                  >
                    Open Task Manager
                  </DashboardJumpLink>
                </div>
                <TodayKitchenGlance
                  records={records}
                  day={day}
                  onNavigate={onNavigate}
                />
                <div
                  className="today-soft-stream"
                  aria-label="Other parts of today"
                >
                  {groups.map((g) => (
                    <section key={g.title}>
                      <p className="eyebrow">{g.label}</p>
                      <h2>
                        <DashboardJumpLink
                          destination={dashboardDestinations[g.title]}
                          onNavigate={onNavigate}
                        >
                          {g.title}
                        </DashboardJumpLink>
                      </h2>
                      {g.items.length ? (
                        <ul>
                          {g.items.map((r) => (
                            <li key={r.id}>{g.render(r)}</li>
                          ))}
                        </ul>
                      ) : (
                        <p>Nothing scheduled for today.</p>
                      )}
                    </section>
                  ))}
                  <section>
                    <p className="eyebrow">Private</p>
                    <h2>
                      <DashboardJumpLink
                        destination={dashboardDestinations.Prayer}
                        onNavigate={onNavigate}
                      >
                        Prayer
                      </DashboardJumpLink>
                    </h2>
                    <p>
                      {records.filter((r) => r.moduleId === "prayers").length}{" "}
                      saved intentions
                    </p>
                    <small>Intention details stay off the dashboard.</small>
                  </section>
                </div>
                <TodaySectionShortcuts onNavigate={onNavigate} />
                <p className="today-soft-note">
                  Weather and Mass readings are not connected. No external
                  information is invented.
                </p>
              </details>
            </>
          )}
        </>
      )}
      {error && records.length > 0 && <p role="alert">{error}</p>}
      <p className="warning">
        Pre-release workspace. Only personal, owner-scoped records are
        displayed. Automatic reminders and external integrations are not active.
      </p>
    </section>
  );
}
