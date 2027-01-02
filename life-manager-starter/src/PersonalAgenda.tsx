import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { User } from "firebase/auth";
import { db } from "./firebase";
import {
  createRecordsRepository,
  type StoredRecord,
} from "./recordsRepository";
import { More } from "./calm";
import "./personal-agenda.css";
export function agendaGroups(items: StoredRecord[]) {
  const groups = new Map<string, StoredRecord[]>();
  for (const item of [...items].sort((a, b) =>
    (a.values.dueDate || "9999").localeCompare(b.values.dueDate || "9999"),
  )) {
    const key = item.values.dueDate || "Unscheduled";
    groups.set(key, [...(groups.get(key) || []), item]);
  }
  return [...groups.entries()];
}
export function PersonalAgenda({ user }: { user: User }) {
  const [items, setItems] = useState<StoredRecord[]>([]),
    [selected, setSelected] = useState<string | null>(null),
    [title, setTitle] = useState(""),
    [date, setDate] = useState(""),
    [details, setDetails] = useState(""),
    [editing, setEditing] = useState<string | null>(null),
    [filter, setFilter] = useState<"upcoming" | "all">("upcoming"),
    [busy, setBusy] = useState(false),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  const repo = db ? createRecordsRepository(db, user.uid) : null;
  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    if (!db) {
      setError("Database unavailable.");
      setLoading(false);
      return;
    }
    try {
      const rows = await createRecordsRepository(db, user.uid).list();
      setItems(
        rows.filter(
          (r) => r.moduleId === "events" && r.workspaceId === "personal",
        ),
      );
    } catch {
      setError("Could not load events.");
    } finally {
      setLoading(false);
    }
  }, [user.uid]);
  useEffect(() => {
    void reload();
  }, [reload]);
  const today = new Date();
  const key = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const visible = items.filter(
    (r) => filter === "all" || !r.values.dueDate || r.values.dueDate >= key,
  );
  const groups = agendaGroups(visible);
  const active = visible.find((r) => r.id === selected) || visible[0];
  const clear = () => {
    setEditing(null);
    setTitle("");
    setDate("");
    setDetails("");
  };
  const edit = (r: StoredRecord) => {
    setEditing(r.id);
    setTitle(r.values.title || "");
    setDate(r.values.dueDate || "");
    setDetails(r.values.details || "");
  };
  async function save(e: FormEvent) {
    e.preventDefault();
    if (!repo || busy || !title.trim() || !date) return;
    setBusy(true);
    setError("");
    try {
      const values = { title: title.trim(), dueDate: date, details };
      if (editing)
        await repo.update(editing, {
          ...items.find((r) => r.id === editing)?.values,
          ...values,
        });
      else
        await repo.create({
          moduleId: "events",
          workspaceId: "personal",
          values,
        });
      clear();
      await reload();
    } catch {
      setError("Could not save event. Your draft is preserved.");
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    if (!repo || !active || busy || !window.confirm("Delete this event?"))
      return;
    setBusy(true);
    try {
      await repo.remove(active.id);
      setSelected(null);
      if (editing === active.id) clear();
      await reload();
    } catch {
      setError("Could not delete event.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="personal-agenda">
      <header>
        <p className="eyebrow">Personal planning</p>
        <h1>Events</h1>
        <p>A gentle timeline of what is coming up, with one event in focus.</p>
      </header>
      {error && <p role="alert">{error}</p>}
      <div className="agenda-controls" role="group" aria-label="Event view">
        <button
          type="button"
          aria-pressed={filter === "upcoming"}
          onClick={() => setFilter("upcoming")}
        >
          Upcoming
        </button>
        <button
          type="button"
          aria-pressed={filter === "all"}
          onClick={() => setFilter("all")}
        >
          All events
        </button>
      </div>
      <div className="agenda-layout">
        <div className="agenda-rail" aria-label="Event timeline">
          {groups.map(([day, rows]) => (
            <section key={day}>
              <time>{day}</time>
              {rows.map((r) => (
                <button
                  type="button"
                  key={r.id}
                  aria-pressed={active?.id === r.id}
                  onClick={() => setSelected(r.id)}
                >
                  {r.values.title}
                </button>
              ))}
            </section>
          ))}
          {!groups.length && <p>No events in this view.</p>}
        </div>
        <article className="agenda-spotlight" aria-live="polite">
          <p className="eyebrow">Selected event</p>
          <h2>{active?.values.title || "Your next occasion"}</h2>
          <p>{active?.values.dueDate || "Choose an event to see details."}</p>
          {active?.values.details && <p>{active.values.details}</p>}
          {active && (
            <div>
              <button
                type="button"
                disabled={busy}
                onClick={() => edit(active)}
              >
                Edit event
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void remove()}
              >
                Delete event
              </button>
            </div>
          )}
        </article>
      </div>
      <More
        title={editing ? "Edit event" : "Plan an event"}
        hint={editing ? title : "A title, a date and optional details"}
        open={editing !== null}
      >
        <form className="agenda-editor" onSubmit={(e) => void save(e)}>
          <label>
            Event title
            <input
              required
              maxLength={160}
              value={title}
              disabled={busy}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
          <label>
            Date
            <input
              required
              type="date"
              value={date}
              disabled={busy}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
          <label>
            Details
            <textarea
              rows={4}
              maxLength={3000}
              value={details}
              disabled={busy}
              onChange={(e) => setDetails(e.target.value)}
            />
          </label>
          <button
            type="submit"
            className="primary"
            disabled={busy || !repo || !title.trim() || !date}
          >
            {busy ? "Saving..." : editing ? "Save changes" : "Save event"}
          </button>
          {editing && (
            <button type="button" disabled={busy} onClick={clear}>
              Cancel edit
            </button>
          )}
        </form>
      </More>
      {loading && <p role="status">Loading events...</p>}
      <p className="warning">
        Personal, owner-scoped records only. This is not connected to an
        external calendar or invitations.
      </p>
    </section>
  );
}
