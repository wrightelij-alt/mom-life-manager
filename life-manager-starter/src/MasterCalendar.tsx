import { useCallback, useEffect, useState } from "react";
import type { User } from "firebase/auth";
import { db } from "./firebase";
import {
  createRecordsRepository,
  type StoredRecord,
} from "./recordsRepository";
import { livingSpecs } from "./LivingSectionCatalog";
import { personalSpecs } from "./PersonalSectionStudio";
import { familySpecs } from "./FamilyStudio";
import "./master-calendar.css";
const sources: Record<string, { label: string; route: string }> = {
  tasks: { label: "Task", route: "tasks" },
  events: { label: "Event", route: "events" },
  meals: { label: "Meal", route: "weekly-meal-planner" },
  household: { label: "Home", route: "household-chores" },
  exercise: { label: "Movement", route: "exercise-planner" },
};
for (const spec of livingSpecs) {
  if (!(spec.id in sources))
    sources[spec.id] = { label: spec.title, route: spec.id };
}
for (const [id, spec] of Object.entries(personalSpecs)) {
  sources["personal-" + id] = { label: spec.title, route: "personal-" + id };
}
for (const [id, spec] of Object.entries(familySpecs)) {
  sources["family-" + id] = { label: spec.title, route: "family-" + id };
}
export function calendarDate(r: StoredRecord): string | undefined {
  const date = r.values.dueDate || r.values.date || r.values.startDate;
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date))
    return undefined;
  const [y, m, d] = date.split("-").map(Number),
    parsed = new Date(y, m - 1, d);
  return parsed.getFullYear() === y &&
    parsed.getMonth() === m - 1 &&
    parsed.getDate() === d
    ? date
    : undefined;
}
export function calendarVisibleRecords(rows: StoredRecord[]) {
  return rows.filter(
    (r) =>
      r.workspaceId === "personal" &&
      Object.prototype.hasOwnProperty.call(sources, r.moduleId) &&
      !(r.moduleId === "tasks" && r.values.completed === "true") &&
      !(
        r.moduleId === "family-family-activities" &&
        r.values.stage === "enjoyed"
      ),
  );
}
function key(y: number, m: number, d: number) {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}
export function calendarSources() {
  return sources;
}
export function MasterCalendar({
  user,
  onNavigate,
}: {
  user: User;
  onNavigate: (page: string) => void;
}) {
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [selected, setSelected] = useState(() => {
    const d = new Date();
    return key(d.getFullYear(), d.getMonth(), d.getDate());
  });
  const [rows, setRows] = useState<StoredRecord[]>([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    if (!db) {
      setError("Database unavailable.");
      setLoading(false);
      return;
    }
    try {
      const items = await createRecordsRepository(db, user.uid).list();
      setRows(calendarVisibleRecords(items));
    } catch {
      setError("Calendar records could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [user.uid]);
  useEffect(() => {
    void reload();
  }, [reload]);
  const year = month.getFullYear(),
    m = month.getMonth(),
    days = new Date(year, m + 1, 0).getDate(),
    offset = new Date(year, m, 1).getDay();
  const byDay = new Map<string, StoredRecord[]>();
  for (const r of rows) {
    const date = calendarDate(r);
    if (date) byDay.set(date, [...(byDay.get(date) || []), r]);
  }
  const selectedRows = byDay.get(selected) || [];
  const todayKey = key(
    new Date().getFullYear(),
    new Date().getMonth(),
    new Date().getDate(),
  );
  const monthCounts = Array.from(
    { length: days },
    (_, i) => (byDay.get(key(year, m, i + 1)) || []).length,
  );
  const monthEntries = monthCounts.reduce((a, b) => a + b, 0);
  const daysWithEntries = monthCounts.filter((n) => n > 0).length;
  const changeMonth = (delta: number) => {
    const next = new Date(year, m + delta, 1);
    setMonth(next);
    setSelected(key(next.getFullYear(), next.getMonth(), 1));
  };
  return (
    <section className="master-calendar">
      <header>
        <p className="eyebrow">Planning · connected overview</p>
        <h1>Master Calendar</h1>
        <p>
          See dated unfinished tasks, events, meals, household care, movement,
          Family, and Personal plans together. Completed tasks remain in Task
          Manager history and enjoyed activities remain in Family Activities.
          Open the original page to make changes.
        </p>
      </header>
      <div className="master-calendar-hero">
        <div className="master-calendar-nav">
          <button
            type="button"
            className="master-calendar-arrow"
            onClick={() => changeMonth(-1)}
            aria-label="Previous month"
          >
            ←
          </button>
          <h2>
            {new Intl.DateTimeFormat(undefined, {
              month: "long",
              year: "numeric",
            }).format(month)}
          </h2>
          <button
            type="button"
            className="master-calendar-arrow"
            onClick={() => changeMonth(1)}
            aria-label="Next month"
          >
            →
          </button>
          <div className="master-calendar-nav-actions">
            <button
              type="button"
              onClick={() => {
                const d = new Date();
                setMonth(new Date(d.getFullYear(), d.getMonth(), 1));
                setSelected(key(d.getFullYear(), d.getMonth(), d.getDate()));
              }}
            >
              Today
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => void reload()}
            >
              Refresh saved plans
            </button>
          </div>
        </div>
        <div className="master-calendar-summary">
          <p>
            <strong>{monthEntries}</strong>{" "}
            {monthEntries === 1 ? "dated entry" : "dated entries"} this month
          </p>
          <p>
            <strong>{daysWithEntries}</strong>{" "}
            {daysWithEntries === 1 ? "day" : "days"} with plans
          </p>
        </div>
        <div
          className="master-calendar-grid"
          role="group"
          aria-label="Choose a date"
        >
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <strong key={d}>{d}</strong>
          ))}
          {Array.from({ length: offset }, (_, i) => (
            <span key={"blank" + i} aria-hidden="true" />
          ))}
          {Array.from({ length: days }, (_, i) => {
            const date = key(year, m, i + 1),
              count = (byDay.get(date) || []).length;
            return (
              <button
                type="button"
                key={date}
                className={
                  "master-calendar-day" +
                  (date === todayKey ? " is-today" : "") +
                  (count > 0 ? " has-items" : "")
                }
                aria-pressed={selected === date}
                onClick={() => setSelected(date)}
              >
                <span>{i + 1}</span>
                {count > 0 && (
                  <>
                    <small>
                      {count} {count === 1 ? "item" : "items"}
                    </small>
                    <span className="master-calendar-dots" aria-hidden="true">
                      {Array.from({ length: Math.min(count, 4) }, (_, dot) => (
                        <i key={dot} />
                      ))}
                    </span>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>
      <section className="master-calendar-agenda" aria-live="polite">
        <h3>
          {new Intl.DateTimeFormat(undefined, { dateStyle: "full" }).format(
            new Date(selected + "T12:00:00"),
          )}
        </h3>
        {loading ? (
          <p>Loading your schedule...</p>
        ) : error ? (
          <p role="alert">{error}</p>
        ) : selectedRows.length ? (
          <ul>
            {selectedRows.map((r) => (
              <li key={r.id}>
                <span className="master-calendar-source">
                  {sources[r.moduleId].label}
                </span>
                <strong>{r.values.title || "Untitled"}</strong>
                <button
                  type="button"
                  onClick={() => onNavigate(sources[r.moduleId].route)}
                >
                  Open {sources[r.moduleId].label} →
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p>No dated entries for this day.</p>
        )}
      </section>
      <p className="warning">
        Personal records only. External calendar synchronization is not enabled.
      </p>
    </section>
  );
}
