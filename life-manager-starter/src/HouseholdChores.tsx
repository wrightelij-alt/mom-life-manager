import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { User } from "firebase/auth";
import { db } from "./firebase";
import {
  createRecordsRepository,
  type StoredRecord,
} from "./recordsRepository";
import { Medallion, More } from "./calm";

type View = "all" | "open" | "done";
export function HouseholdChores({ user }: { user: User }) {
  const [items, setItems] = useState<StoredRecord[]>([]);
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
  return (
    <section aria-labelledby="household-heading">
      <h2 id="household-heading">Household chores</h2>
      <p>
        Plan home responsibilities, track what's finished, and keep a clear view
        of what remains.
      </p>
      <Medallion
        feature="Chore Path"
        count={loading ? "…" : open}
        label="open chores"
        hint={
          loading
            ? undefined
            : `${items.length - open} completed · pick one small step for today.`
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
      ) : visible.length === 0 ? (
        <div className="panel">
          <p>
            {view === "open"
              ? "No open chores. Add one above or enjoy a clear list!"
              : view === "done"
                ? "No completed chores yet."
                : "No chores saved yet. Add your first chore above."}
          </p>
        </div>
      ) : (
        <div className="records">
          {visible.map((item) => (
            <article className="panel" key={item.id}>
              <h4>{item.values.title}</h4>
              {item.values.dueDate && <p>Due: {item.values.dueDate}</p>}
              {item.values.details && (
                <p style={{ whiteSpace: "pre-wrap" }}>{item.values.details}</p>
              )}
              <p>{item.values.status === "done" ? "Completed" : "Open"}</p>
              <button
                type="button"
                disabled={busy}
                onClick={() => void toggle(item)}
              >
                {item.values.status === "done" ? "Mark open" : "Mark complete"}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setEditing(item.id);
                  setTitle(item.values.title);
                  setDetails(item.values.details || "");
                  setDueDate(item.values.dueDate || "");
                }}
              >
                Edit
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void remove(item)}
              >
                Delete
              </button>
            </article>
          ))}
        </div>
      )}
      <p className="warning">
        Private personal workspace. Development preview: use sample information.
      </p>
    </section>
  );
}
