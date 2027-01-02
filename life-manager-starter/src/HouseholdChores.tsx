import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { User } from "firebase/auth";
import { db } from "./firebase";
import {
  createRecordsRepository,
  type StoredRecord,
} from "./recordsRepository";
import { More } from "./calm";
import { ThemedCenterpiece } from "./themed-centerpiece";

type View = "all" | "open" | "done";
export function HouseholdChores({ user }: { user: User }) {
  const [items, setItems] = useState<StoredRecord[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [view, setView] = useState<View>("open");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const repo = db ? createRecordsRepository(db, user.uid) : null;
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    if (!db) {
      setError("Database is not configured.");
      setLoading(false);
      return;
    }
    try {
      const records = await createRecordsRepository(db, user.uid).list();
      setItems(
        records.filter(
          (r) =>
            r.moduleId === "household" &&
            r.workspaceId === "personal" &&
            typeof r.values?.title === "string",
        ),
      );
    } catch {
      setError("Could not load household chores. Please retry.");
    } finally {
      setLoading(false);
    }
  }, [user.uid]);
  useEffect(() => {
    void load();
  }, [load]);
  const clear = () => {
    setEditing(null);
    setTitle("");
    setDetails("");
    setDueDate("");
  };
  async function save(e: FormEvent) {
    e.preventDefault();
    const clean = title.trim();
    if (
      !repo ||
      busy ||
      !clean ||
      clean.length > 160 ||
      details.length > 1000 ||
      (dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(dueDate))
    )
      return;
    setBusy(true);
    setError("");
    try {
      const old = items.find((i) => i.id === editing);
      const values = {
        title: clean,
        details: details.trim(),
        dueDate,
        status: old?.values.status === "done" ? "done" : "open",
      };
      if (editing) await repo.update(editing, values);
      else
        await repo.create({
          moduleId: "household",
          workspaceId: "personal",
          values,
        });
      clear();
      await load();
    } catch {
      setError("Save failed. Your form has been preserved.");
    } finally {
      setBusy(false);
    }
  }
  async function toggle(item: StoredRecord) {
    if (!repo || busy) return;
    setBusy(true);
    setError("");
    try {
      await repo.update(item.id, {
        ...item.values,
        status: item.values.status === "done" ? "open" : "done",
      });
      await load();
    } catch {
      setError("Could not update chore. Please retry.");
    } finally {
      setBusy(false);
    }
  }
  async function remove(item: StoredRecord) {
    if (!repo || busy || !window.confirm("Delete this household chore?"))
      return;
    setBusy(true);
    setError("");
    try {
      await repo.remove(item.id);
      if (editing === item.id) clear();
      await load();
    } catch {
      setError("Delete failed. Please retry.");
    } finally {
      setBusy(false);
    }
  }
  const open = items.filter((i) => i.values.status !== "done").length;
  const visible = items
    .filter(
      (i) =>
        view === "all" ||
        (view === "done"
          ? i.values.status === "done"
          : i.values.status !== "done"),
    )
    .sort((a, b) =>
      (a.values.dueDate || "9999").localeCompare(b.values.dueDate || "9999"),
    );
  const active = visible.find((i) => i.id === selected) ?? visible[0];
  return (
    <section aria-labelledby="household-heading">
      <h2 id="household-heading">Household chores</h2>
      <p>
        Plan home responsibilities, track what's finished, and keep a clear view
        of what remains.
      </p>
      <ThemedCenterpiece
        kind="trail"
        feature="Chore Path"
        hint={
          loading
            ? "Loading chores..."
            : `${open} open chores · ${items.length - open} completed · pick one small step for today.`
        }
        items={visible.map((r) => ({
          id: r.id,
          title: r.values.title,
          meta:
            r.values.dueDate ||
            (r.values.status === "done" ? "Completed" : "Open"),
          stage: r.values.status === "done" ? "Completed" : "Open",
          date: r.values.dueDate || undefined,
          body: r.values.details || undefined,
        }))}
        activeId={active?.id}
        onSelect={setSelected}
        emptyText={
          view === "open"
            ? "No open chores. Add one above or enjoy a clear list!"
            : view === "done"
              ? "No completed chores yet."
              : "No chores saved yet. Add your first chore above."
        }
      />
      {error && (
        <div role="alert" className="panel">
          <p>{error}</p>
          <button
            type="button"
            disabled={busy || loading}
            onClick={() => void load()}
          >
            Retry loading
          </button>
        </div>
      )}
      <More
        title={editing ? "Edit chore" : "Add a chore"}
        hint={editing ? title : "A task, an optional date and notes"}
        open={editing !== null}
      >
        <form className="panel" onSubmit={(e) => void save(e)}>
          <label>
            Chore
            <input
              required
              maxLength={160}
              value={title}
              disabled={busy}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Clean kitchen"
            />
          </label>
          <label>
            Due date (optional)
            <input
              type="date"
              value={dueDate}
              disabled={busy}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </label>
          <label>
            Notes (optional)
            <textarea
              rows={3}
              maxLength={1000}
              value={details}
              disabled={busy}
              onChange={(e) => setDetails(e.target.value)}
            />
          </label>
          <button
            className="primary"
            type="submit"
            disabled={busy || !repo || !title.trim()}
          >
            {busy ? "Saving..." : editing ? "Save changes" : "Add chore"}
          </button>
          {editing && (
            <button type="button" disabled={busy} onClick={clear}>
              Cancel editing
            </button>
          )}
        </form>
      </More>
      <h3>Chores</h3>
      <div role="group" aria-label="Filter chores">
        {(["open", "done", "all"] as const).map((filter) => (
          <button
            type="button"
            key={filter}
            aria-pressed={view === filter}
            onClick={() => setView(filter)}
          >
            {filter === "open"
              ? "Open"
              : filter === "done"
                ? "Completed"
                : "All"}
          </button>
        ))}
      </div>
      {loading ? (
        <p role="status">Loading chores...</p>
      ) : error && items.length === 0 ? (
        <p>Chores cannot be displayed until loading succeeds.</p>
      ) : active ? (
        <article className="panel" aria-live="polite">
          <p className="eyebrow">Selected chore</p>
          <h4>{active.values.title}</h4>
          {active.values.dueDate && <p>Due: {active.values.dueDate}</p>}
          {active.values.details && (
            <p style={{ whiteSpace: "pre-wrap" }}>{active.values.details}</p>
          )}
          <p>{active.values.status === "done" ? "Completed" : "Open"}</p>
          <button
            type="button"
            disabled={busy}
            onClick={() => void toggle(active)}
          >
            {active.values.status === "done" ? "Mark open" : "Mark complete"}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setSelected(active.id);
              setEditing(active.id);
              setTitle(active.values.title);
              setDetails(active.values.details || "");
              setDueDate(active.values.dueDate || "");
            }}
          >
            Edit
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void remove(active)}
          >
            Delete
          </button>
        </article>
      ) : null}
      <p className="warning">
        Private personal workspace. Development preview: use sample information.
      </p>
    </section>
  );
}
