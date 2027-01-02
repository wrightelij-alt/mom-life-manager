import { useState } from "react";
import type { StoredRecord } from "./recordsRepository";
import { localDateOffset } from "./DayOutlook";
import { GentleOverdue } from "./GentleOverdue";
import "./today-horizon.css";
type Upcoming = {
  id: string;
  title: string;
  day: string;
  category: string;
  destination: string;
};
const destinations: Record<string, { label: string; route: string }> = {
  tasks: { label: "Task", route: "tasks" },
  events: { label: "Event", route: "master-calendar" },
  meals: { label: "Meal", route: "weekly-meal-planner" },
  household: { label: "Home", route: "home-dashboard" },
  exercise: { label: "Movement", route: "exercise-planner" },
  "cleaning-schedule": { label: "Cleaning", route: "home-dashboard" },
  "home-maintenance": { label: "Maintenance", route: "home-dashboard" },
  "family-family-meetings": {
    label: "Family meeting",
    route: "family-family-meetings",
  },
  "family-family-activities": {
    label: "Family activity",
    route: "family-family-activities",
  },
};
const homeModules = new Set(["cleaning-schedule", "home-maintenance"]);
const datedByDate = new Set([
  ...homeModules,
  "family-family-meetings",
  "family-family-activities",
]);
function recordDate(r: StoredRecord) {
  return datedByDate.has(r.moduleId) ? r.values.date : r.values.dueDate;
}
function dated(r: StoredRecord) {
  const date = recordDate(r);
  return (
    r.workspaceId === "personal" &&
    Boolean(destinations[r.moduleId]) &&
    typeof date === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    !(r.moduleId === "tasks" && r.values.completed === "true") &&
    !(r.moduleId === "family-family-activities" && r.values.stage === "enjoyed")
  );
}
export function upcomingWeek(
  rows: StoredRecord[],
  today: string,
  last: string,
): Upcoming[] {
  return rows
    .filter((r) => dated(r) && recordDate(r) >= today && recordDate(r) <= last)
    .map((r) => ({
      id: r.id,
      title: r.values.title || "Untitled item",
      day: recordDate(r),
      category: destinations[r.moduleId].label,
      destination: destinations[r.moduleId].route,
    }))
    .sort(
      (a, b) => a.day.localeCompare(b.day) || a.title.localeCompare(b.title),
    );
}
export function overdueHomeCare(rows: StoredRecord[], today: string) {
  return rows
    .filter(
      (r) => dated(r) && homeModules.has(r.moduleId) && recordDate(r) < today,
    )
    .sort((a, b) => recordDate(a).localeCompare(recordDate(b)));
}
export function familyPulse(rows: StoredRecord[]) {
  const personal = rows.filter((r) => r.workspaceId === "personal");
  return {
    followups: personal.filter(
      (r) =>
        r.moduleId === "family-family-meetings" &&
        r.values.stage === "discussed",
    ).length,
    activities: personal.filter(
      (r) =>
        r.moduleId === "family-family-activities" &&
        r.values.stage !== "enjoyed",
    ).length,
  };
}
export function TodayHorizon({
  records,
  onNavigate,
}: {
  records: StoredRecord[];
  onNavigate?: (page: string) => void;
}) {
  const today = localDateOffset(0),
    tomorrow = localDateOffset(1),
    last = localDateOffset(7);
  const items = upcomingWeek(records, today, last);
  const tomorrowItems = items.filter((item) => item.day === tomorrow);
  const overdue = overdueHomeCare(records, today);
  const family = familyPulse(records);
  const [resetChecks, setResetChecks] = useState<string[]>([]),
    [showAll, setShowAll] = useState(false);
  const visibleItems = showAll ? items : items.slice(0, 7);
  const resetItems = [
    { id: "tomorrow", label: "Look at tomorrow", route: "tomorrow-dashboard" },
    { id: "loose", label: "Review loose thoughts", route: "notes" },
    { id: "ready", label: "Choose one thing to start with", route: "tasks" },
  ];
  return (
    <section className="today-horizon" aria-label="Coming up">
      <div className="today-horizon-heading">
        <div>
          <p className="eyebrow">Look ahead</p>
          <h2>Coming up this week</h2>
        </div>
        <button
          type="button"
          disabled={!onNavigate}
          onClick={() => onNavigate?.("master-calendar")}
        >
          Open calendar
        </button>
      </div>
      <GentleOverdue records={records} today={today} onNavigate={onNavigate} />
      {overdue.length > 0 && (
        <div className="today-horizon-overdue" role="status">
          <div>
            <strong>
              {overdue.length} home-care item{overdue.length === 1 ? "" : "s"}{" "}
              due
            </strong>
            <p>
              {overdue
                .slice(0, 2)
                .map((r) => r.values.title)
                .join(" · ")}
              {overdue.length > 2 ? " and more" : ""}
            </p>
          </div>
          <button
            type="button"
            disabled={!onNavigate}
            onClick={() => onNavigate?.("home-dashboard")}
          >
            Review home care
          </button>
        </div>
      )}
      {items.length ? (
        <ul>
          {visibleItems.map((item) => (
            <li key={item.id}>
              <time dateTime={item.day}>
                {item.day === today
                  ? "Today"
                  : item.day === tomorrow
                    ? "Tomorrow"
                    : item.day}
              </time>
              <span>
                {item.title}
                <small>{item.category}</small>
              </span>
              <button
                type="button"
                disabled={!onNavigate}
                onClick={() => onNavigate?.(item.destination)}
              >
                Open
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p>
          No dated tasks, events, meals or home activities saved for the next
          week.
        </p>
      )}
      {items.length > 7 && (
        <button
          type="button"
          aria-expanded={showAll}
          onClick={() => setShowAll((value) => !value)}
        >
          {showAll
            ? "Show fewer upcoming items"
            : `Show all ${items.length} upcoming items`}
        </button>
      )}
      <div className="today-horizon-family">
        <div>
          <h3>Family plans</h3>
          <p>
            {family.followups} meeting follow-up
            {family.followups === 1 ? "" : "s"} awaiting attention ·{" "}
            {family.activities} activities still being planned
          </p>
        </div>
        <div>
          <button
            type="button"
            disabled={!onNavigate}
            onClick={() => onNavigate?.("family-family-meetings")}
          >
            Family meetings
          </button>
          <button
            type="button"
            disabled={!onNavigate}
            onClick={() => onNavigate?.("family-family-activities")}
          >
            Family activities
          </button>
        </div>
      </div>
      <div className="today-horizon-tomorrow">
        <div>
          <h3>Make tomorrow easier</h3>
          <p>
            {tomorrowItems.length
              ? `${tomorrowItems.length} scheduled item${tomorrowItems.length === 1 ? "" : "s"} for tomorrow.`
              : "Nothing dated for tomorrow yet."}
          </p>
        </div>
        <button
          type="button"
          disabled={!onNavigate}
          onClick={() => onNavigate?.("tomorrow-dashboard")}
        >
          See tomorrow
        </button>
      </div>
      <details className="today-evening-reset">
        <summary>Optional evening reset</summary>
        <p>
          Three gentle prompts, not another required checklist. These checks are
          temporary and do not change your saved records.
        </p>
        <ul>
          {resetItems.map((item) => (
            <li key={item.id}>
              <label>
                <input
                  type="checkbox"
                  checked={resetChecks.includes(item.id)}
                  onChange={() =>
                    setResetChecks((current) =>
                      current.includes(item.id)
                        ? current.filter((x) => x !== item.id)
                        : [...current, item.id],
                    )
                  }
                />
                {item.label}
              </label>
              <button
                type="button"
                disabled={!onNavigate}
                onClick={() => onNavigate?.(item.route)}
              >
                Open
              </button>
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => setResetChecks([])}>
          Reset checks
        </button>
      </details>
    </section>
  );
}
