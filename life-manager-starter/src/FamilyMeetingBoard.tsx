import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { User } from "firebase/auth";
import { db } from "./firebase";
import {
  createRecordsRepository,
  type StoredRecord,
} from "./recordsRepository";
import { More } from "./calm";
import "./family-meeting-board.css";

const moduleId = "family-family-meetings";

export function meetingAgenda(rows: StoredRecord[], date: string) {
  return rows
    .filter(
      (r) =>
        r.moduleId === moduleId &&
        r.workspaceId === "personal" &&
        r.values.date === date,
    )
    .sort(
      (a, b) =>
        Number(a.values.stage === "followed up") -
          Number(b.values.stage === "followed up") ||
        (a.values.title || "").localeCompare(b.values.title || ""),
    );
}

/** Every task linked to one meeting topic. Older records may hold more than one link. */
export function linkedMeetingTasks(rows: StoredRecord[], meetingId: string) {
  return rows.filter(
    (r) =>
      r.moduleId === "tasks" &&
      r.workspaceId === "personal" &&
      r.values.sourceMeetingId === meetingId,
  );
}

export function linkedMeetingTask(rows: StoredRecord[], meetingId: string) {
  return linkedMeetingTasks(rows, meetingId)[0];
}

export function meetingTaskSummary(tasks: StoredRecord[]) {
  if (!tasks.length) return "";
  const open = tasks.filter((task) => task.values.completed !== "true").length;
  if (tasks.length === 1) return `Linked task: ${open ? "Open" : "Completed"}`;
  return `Linked tasks: ${tasks.length} (${open} open, ${tasks.length - open} completed)`;
}

export function meetingDates(rows: StoredRecord[], current: string) {
  return Array.from(
    new Set([
      current,
      ...rows
        .filter((r) => r.moduleId === moduleId && r.workspaceId === "personal")
        .map((r) => r.values.date)
        .filter(Boolean),
    ]),
  )
    .sort()
    .reverse();
}

export function FamilyMeetingBoard({
  user,
  onNavigate,
}: {
  user: User;
  onNavigate?: (page: string) => void;
}) {
  const today = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  const [rows, setRows] = useState<StoredRecord[]>([]),
    [date, setDate] = useState(today),
    [title, setTitle] = useState(""),
    [owner, setOwner] = useState(""),
    [notes, setNotes] = useState(""),
    [due, setDue] = useState(""),
    [editing, setEditing] = useState<string | null>(null),
    [busy, setBusy] = useState(false),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  const repo = db ? createRecordsRepository(db, user.uid) : null;

  const reload = useCallback(async () => {
    setLoading(true);
    if (!db) {
      setError("Database unavailable.");
      setLoading(false);
      return;
    }
    try {
      const all = await createRecordsRepository(db, user.uid).list();
      setRows(
        all.filter(
          (r) =>
            r.workspaceId === "personal" &&
            (r.moduleId === moduleId || r.moduleId === "tasks"),
        ),
      );
      setError("");
    } catch {
      setError("Could not load meeting agenda.");
    } finally {
      setLoading(false);
    }
  }, [user.uid]);
  useEffect(() => {
    void reload();
  }, [reload]);

  const dates = meetingDates(rows, date),
    visible = meetingAgenda(rows, date),
    followed = visible.filter((r) => r.values.stage === "followed up").length;
  const clear = () => {
    setEditing(null);
    setTitle("");
    setOwner("");
    setNotes("");
    setDue("");
  };

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!repo || busy || !title.trim()) return;
    setBusy(true);
    setError("");
    try {
      if (editing) {
        const existing = rows.find((r) => r.id === editing);
        if (!existing) throw new Error("Missing item");
        await repo.update(editing, {
          ...existing.values,
          title: title.trim(),
          extra: owner.trim(),
          notes,
          date,
          dueDate: due,
        });
      } else {
        await repo.create({
          moduleId,
          workspaceId: "personal",
          values: {
            title: title.trim(),
            extra: owner.trim(),
            notes,
            date,
            dueDate: due,
            stage: "agenda",
          },
        });
      }
      clear();
      await reload();
    } catch {
      setError("Could not save agenda item. Your draft is preserved.");
    } finally {
      setBusy(false);
    }
  }

  async function change(r: StoredRecord, stage: string) {
    if (!repo || busy) return;
    setBusy(true);
    setError("");
    try {
      await repo.update(r.id, { ...r.values, stage });
      await reload();
    } catch {
      setError("Could not update follow-up status.");
    } finally {
      setBusy(false);
    }
  }

  async function createTask(r: StoredRecord) {
    if (!repo || busy || linkedMeetingTasks(rows, r.id).length) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await repo.create({
        moduleId: "tasks",
        workspaceId: "personal",
        values: {
          title: r.values.title,
          details: [r.values.extra, r.values.notes].filter(Boolean).join(" · "),
          dueDate: r.values.dueDate || "",
          priority: "normal",
          recurrence: "none",
          completed: "false",
          sourceMeetingId: r.id,
        },
      });
      setNotice("Follow-up added to Tasks.");
      await reload();
    } catch {
      setError("Could not create task. Please retry.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(r: StoredRecord) {
    if (
      !repo ||
      busy ||
      !window.confirm(
        "Remove this meeting item? Linked tasks will remain in Tasks.",
      )
    )
      return;
    setBusy(true);
    setError("");
    try {
      await repo.remove(r.id);
      if (editing === r.id) clear();
      await reload();
    } catch {
      setError("Could not remove meeting item.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="family-meeting-board">
      <header>
        <p className="eyebrow">Family · Private</p>
        <h1>Family Meetings</h1>
        <p>
          Keep decisions and follow-ups together, then turn agreed actions into
          tasks without entering them twice.
        </p>
      </header>
      <section
        className="family-meeting-center"
        aria-label="Conversation Circle"
      >
        <h2>Conversation Circle</h2>
        <div className="family-meeting-overview">
          <div
            className="family-meeting-ring"
            role="img"
            aria-label={`${followed} of ${visible.length} topics followed up`}
          >
            <strong>
              {followed}
              <span>/{visible.length}</span>
            </strong>
            <small>followed up</small>
          </div>
          <div className="family-meeting-dates">
            <label>
              Meeting date
              <input
                type="date"
                value={date}
                disabled={busy}
                onChange={(e) => {
                  if (!e.target.value) return;
                  setDate(e.target.value);
                  clear();
                }}
              />
            </label>
            <label>
              Recent meetings
              <select
                value={date}
                disabled={busy}
                onChange={(e) => {
                  if (!e.target.value) return;
                  setDate(e.target.value);
                  clear();
                }}
              >
                {dates.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
        <p role="status" aria-live="polite">
          {followed} of {visible.length} topics followed up.
        </p>
        <ul>
          {visible.map((r) => {
            const tasks = linkedMeetingTasks(rows, r.id),
              summary = meetingTaskSummary(tasks),
              stage = r.values.stage;
            return (
              <li key={r.id}>
                <div>
                  <strong>{r.values.title}</strong>
                  {r.values.extra && (
                    <small>Person or next step: {r.values.extra}</small>
                  )}
                  {r.values.notes && <p>{r.values.notes}</p>}
                  {r.values.dueDate && (
                    <small>
                      Due:{" "}
                      <time dateTime={r.values.dueDate}>
                        {r.values.dueDate}
                      </time>
                    </small>
                  )}
                  <small>Status: {stage}</small>
                  {summary && <small>{summary}</small>}
                </div>
                <div className="family-meeting-actions">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void change(
                        r,
                        stage === "followed up"
                          ? "discussed"
                          : stage === "agenda"
                            ? "discussed"
                            : "followed up",
                      )
                    }
                  >
                    {stage === "followed up"
                      ? "Reopen follow-up"
                      : stage === "agenda"
                        ? "Mark discussed"
                        : "Mark followed up"}
                  </button>
                  {!tasks.length && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void createTask(r)}
                    >
                      Add follow-up to Tasks
                    </button>
                  )}
                  {tasks.length > 0 && onNavigate && (
                    <button type="button" onClick={() => onNavigate("tasks")}>
                      Open Tasks →
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setEditing(r.id);
                      setTitle(r.values.title);
                      setOwner(r.values.extra || "");
                      setNotes(r.values.notes || "");
                      setDue(r.values.dueDate || "");
                    }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void remove(r)}
                  >
                    Remove
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
        {!visible.length && <p>No agenda topics for this date yet.</p>}
        <More
          title={editing ? "Edit topic" : "Add agenda topic"}
          hint={editing ? title : `${visible.length} topics for this meeting`}
          open={editing !== null}
        >
        <form onSubmit={(e) => void save(e)}>
          <label>
            Topic
            <input
              required
              maxLength={160}
              value={title}
              disabled={busy}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
          <label>
            Person or next step
            <input
              maxLength={500}
              value={owner}
              disabled={busy}
              onChange={(e) => setOwner(e.target.value)}
            />
          </label>
          <label>
            Follow-up due date (optional)
            <input
              type="date"
              value={due}
              disabled={busy}
              onChange={(e) => setDue(e.target.value)}
            />
          </label>
          <label>
            Discussion notes
            <textarea
              rows={3}
              maxLength={3000}
              value={notes}
              disabled={busy}
              onChange={(e) => setNotes(e.target.value)}
            />
          </label>
          <button type="submit" disabled={busy || !repo || !title.trim()}>
            {busy ? "Saving..." : editing ? "Save changes" : "Add topic"}
          </button>
          {editing && (
            <button type="button" disabled={busy} onClick={clear}>
              Cancel edit
            </button>
          )}
        </form>
        </More>
        {loading && <p role="status">Loading meeting topics...</p>}
        {notice && <p role="status">{notice}</p>}
        {error && <p role="alert">{error}</p>}
      </section>
      <p className="warning">
        Owner-only meeting notes. Tasks are created only when requested; no
        notifications or automatic assignments.
      </p>
    </section>
  );
}
