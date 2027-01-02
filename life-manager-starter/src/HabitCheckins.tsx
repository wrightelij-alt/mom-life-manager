import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { User } from "firebase/auth";
import { db } from "./firebase";
import {
  createRecordsRepository,
  type StoredRecord,
} from "./recordsRepository";
import { More } from "./calm";
import { ThemedCenterpiece } from "./themed-centerpiece";
import "./habit-checkins.css";
export function readCheckins(value: string | undefined): string[] {
  try {
    const parsed: unknown = JSON.parse(value || "[]");
    return Array.isArray(parsed)
      ? [
          ...new Set(
            parsed.filter(
              (v): v is string =>
                typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v),
            ),
          ),
        ]
          .sort()
          .slice(-365)
      : [];
  } catch {
    return [];
  }
}
export function toggleCheckin(days: string[], date: string) {
  return days.includes(date)
    ? days.filter((d) => d !== date)
    : [...days, date].sort().slice(-365);
}
function localDate(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export function HabitCheckins({ user }: { user: User }) {
  const [rows, setRows] = useState<StoredRecord[]>([]),
    [name, setName] = useState(""),
    [frequency, setFrequency] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true),
    [selected, setSelected] = useState("");
  const repo = db ? createRecordsRepository(db, user.uid) : null;
  const reload = useCallback(async () => {
    if (!db) {
      setError("Database unavailable.");
      setLoading(false);
      return;
    }
    try {
      const records = await createRecordsRepository(db, user.uid).list();
      setRows(
        records.filter(
          (r) =>
            r.moduleId === "planning-habits" && r.workspaceId === "personal",
        ),
      );
      setError("");
    } catch {
      setError("Could not load habits.");
    } finally {
      setLoading(false);
    }
  }, [user.uid]);
  useEffect(() => {
    void reload();
  }, [reload]);
  async function create(e: FormEvent) {
    e.preventDefault();
    if (!repo || busy || !name.trim()) return;
    setBusy(true);
    try {
      await repo.create({
        moduleId: "planning-habits",
        workspaceId: "personal",
        values: {
          title: name.trim(),
          extra: frequency.trim(),
          notes: "",
          stage: "trying",
          checkins: "[]",
        },
      });
      setName("");
      setFrequency("");
      await reload();
    } catch {
      setError("Could not save habit.");
    } finally {
      setBusy(false);
    }
  }
  async function checkin(row: StoredRecord, date: string) {
    if (!repo || busy) return;
    setBusy(true);
    try {
      const fresh = (await repo.list()).find(
        (r) =>
          r.id === row.id &&
          r.moduleId === "planning-habits" &&
          r.workspaceId === "personal",
      );
      if (!fresh) throw new Error("Habit unavailable");
      await repo.update(fresh.id, {
        ...fresh.values,
        checkins: JSON.stringify(
          toggleCheckin(readCheckins(fresh.values.checkins), date),
        ),
      });
      await reload();
    } catch {
      setError("Could not save check-in. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  async function remove(row: StoredRecord) {
    if (!repo || busy || !window.confirm(`Delete ${row.values.title}?`)) return;
    setBusy(true);
    try {
      await repo.remove(row.id);
      await reload();
    } catch {
      setError("Could not delete habit.");
    } finally {
      setBusy(false);
    }
  }
  const week = Array.from({ length: 7 }, (_, i) => localDate(i - 6));
  const today = localDate();
  const weekCheckins = rows.reduce(
    (n, row) =>
      n +
      readCheckins(row.values.checkins).filter((d) => week.includes(d)).length,
    0,
  );
  const activeHabit = rows.find((r) => r.id === selected) ?? rows[0];
  return (
    <section className="habit-workspace">
      <header>
        <p className="eyebrow">Personal planning</p>
        <h1>Habit Garden</h1>
      </header>
      {error && <p role="alert">{error}</p>}
      <ThemedCenterpiece
        kind="garden"
        feature="This week's growth"
        hint="A simple record of days you showed up. Missed days are just missed days, not a broken streak."
        items={rows.map((row) => ({
          id: row.id,
          title: row.values.title,
          meta: `${week.filter((d) => readCheckins(row.values.checkins).includes(d)).length} of the last 7 days checked in`,
          stage: row.values.stage,
          body: row.values.extra || undefined,
        }))}
        activeId={activeHabit?.id}
        onSelect={setSelected}
        emptyText="Your garden is ready for the first practice."
      >
        <p className="habit-summary">
          <strong>{weekCheckins}</strong> check-ins in the last 7 days.
        </p>
      </ThemedCenterpiece>
      <div className="habit-list">
        {rows.map((row) => {
          const days = readCheckins(row.values.checkins),
            thisWeek = week.filter((d) => days.includes(d)).length;
          return (
            <article
              key={row.id}
              className={
                activeHabit?.id === row.id
                  ? "habit-card habit-card--active"
                  : "habit-card"
              }
            >
              <div>
                <h2>{row.values.title}</h2>
                <p>{row.values.extra || "Whenever it fits"}</p>
                <p>{thisWeek} of the last 7 days checked in</p>
              </div>
              <div
                className="habit-week"
                aria-label={"Recent check-ins for " + row.values.title}
              >
                {week.map((day) => (
                  <button
                    key={day}
                    type="button"
                    aria-pressed={days.includes(day)}
                    aria-label={`${day}: ${days.includes(day) ? "done" : "not checked"}`}
                    title={day}
                    disabled={busy}
                    onClick={() => void checkin(row, day)}
                  >
                    {Number(day.slice(-2))}
                  </button>
                ))}
              </div>
              <div className="habit-actions">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void checkin(row, today)}
                >
                  {days.includes(today) ? "Undo today" : "Check in today"}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void remove(row)}
                >
                  Delete
                </button>
              </div>
            </article>
          );
        })}
        {!rows.length && !loading && (
          <p>No habits yet. Add one small practice below.</p>
        )}
      </div>
      <More title="Plant a habit" hint="Add one small practice">
        <form className="habit-create" onSubmit={(e) => void create(e)}>
          <label>
            Practice
            <input
              required
              maxLength={160}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Read for ten minutes"
            />
          </label>
          <label>
            When it fits (optional)
            <input
              maxLength={500}
              value={frequency}
              onChange={(e) => setFrequency(e.target.value)}
              placeholder="e.g. After breakfast"
            />
          </label>
          <button type="submit" disabled={busy || !repo || !name.trim()}>
            Add habit
          </button>
        </form>
      </More>
      {loading && <p role="status">Loading...</p>}
      <p className="warning">
        Check-ins are private and saved to your account. No reminders or
        automatic judgments.
      </p>
    </section>
  );
}
