import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { User } from "firebase/auth";
import { db } from "./firebase";
import {
  createRecordsRepository,
  type StoredRecord,
} from "./recordsRepository";
import { More } from "./calm";
import "./reading-shelf.css";
const moduleId = "personal-reading-tracker";
export function readingPercent(current: string, total: string) {
  const a = Number(current),
    b = Number(total);
  return Number.isFinite(a) && Number.isFinite(b) && b > 0
    ? Math.round(Math.min(1, Math.max(0, a / b)) * 100)
    : 0;
}
export function readingShelf(
  rows: StoredRecord[],
  view: "reading" | "to read" | "finished" | "all",
) {
  return rows
    .filter(
      (r) =>
        r.moduleId === moduleId &&
        r.workspaceId === "personal" &&
        (view === "all" || r.values.stage === view),
    )
    .sort((a, b) => a.values.title.localeCompare(b.values.title));
}
export function ReadingShelf({ user }: { user: User }) {
  const [rows, setRows] = useState<StoredRecord[]>([]),
    [view, setView] = useState<"reading" | "to read" | "finished" | "all">(
      "reading",
    ),
    [title, setTitle] = useState(""),
    [author, setAuthor] = useState(""),
    [current, setCurrent] = useState("0"),
    [total, setTotal] = useState(""),
    [notes, setNotes] = useState(""),
    [stage, setStage] = useState("to read"),
    [editing, setEditing] = useState<string | null>(null),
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
      const all = await createRecordsRepository(db, user.uid).list();
      setRows(
        all.filter(
          (r) => r.moduleId === moduleId && r.workspaceId === "personal",
        ),
      );
    } catch {
      setError("Could not load reading shelf.");
    } finally {
      setLoading(false);
    }
  }, [user.uid]);
  useEffect(() => {
    void reload();
  }, [reload]);
  const clear = () => {
    setEditing(null);
    setTitle("");
    setAuthor("");
    setCurrent("0");
    setTotal("");
    setNotes("");
    setStage("to read");
  };
  const edit = (r: StoredRecord) => {
    setEditing(r.id);
    setTitle(r.values.title);
    setAuthor(r.values.extra || "");
    setCurrent(r.values.currentPage || "0");
    setTotal(r.values.totalPages || "");
    setNotes(r.values.notes || "");
    setStage(r.values.stage || "to read");
  };
  async function save(e: FormEvent) {
    e.preventDefault();
    const c = Number(current),
      t = total.trim() ? Number(total) : 0;
    if (
      !repo ||
      busy ||
      !title.trim() ||
      !Number.isInteger(c) ||
      c < 0 ||
      !Number.isInteger(t) ||
      t < 0 ||
      (t > 0 && c > t)
    )
      return;
    setBusy(true);
    setError("");
    try {
      const values = {
        title: title.trim(),
        extra: author.trim(),
        currentPage: String(c),
        totalPages: t ? String(t) : "",
        notes,
        stage,
      };
      if (editing) {
        const original = rows.find((r) => r.id === editing);
        if (!original) throw new Error("Book missing");
        await repo.update(editing, { ...original.values, ...values });
      } else await repo.create({ moduleId, workspaceId: "personal", values });
      clear();
      await reload();
    } catch {
      setError("Could not save book. Your edits are preserved.");
    } finally {
      setBusy(false);
    }
  }
  async function change(r: StoredRecord, next: string) {
    if (!repo || busy) return;
    setBusy(true);
    setError("");
    try {
      await repo.update(r.id, { ...r.values, stage: next });
      await reload();
    } catch {
      setError("Could not change reading status.");
    } finally {
      setBusy(false);
    }
  }
  async function remove(r: StoredRecord) {
    if (
      !repo ||
      busy ||
      !window.confirm(`Remove ${r.values.title} from your shelf?`)
    )
      return;
    setBusy(true);
    try {
      await repo.remove(r.id);
      if (editing === r.id) clear();
      await reload();
    } catch {
      setError("Could not remove book.");
    } finally {
      setBusy(false);
    }
  }
  const visible = readingShelf(rows, view);
  return (
    <section className="reading-shelf">
      <header>
        <p className="eyebrow">Personal · Reading</p>
        <h1>Reading Tracker</h1>
        <p>
          Keep a small, useful bookshelf of what you want to read, what you're
          reading, and what you've finished.
        </p>
      </header>
      <section className="reading-shelf-center" aria-label="Reading Bookshelf">
        <h2>Reading Bookshelf</h2>
        <div className="reading-shelf-tabs">
          {(["reading", "to read", "finished", "all"] as const).map((v) => (
            <button
              type="button"
              key={v}
              aria-pressed={view === v}
              onClick={() => setView(v)}
            >
              {v === "all" ? "All books" : v} ({readingShelf(rows, v).length})
            </button>
          ))}
        </div>
        <ul>
          {visible.map((r) => (
            <li key={r.id}>
              <strong>{r.values.title}</strong>
              {r.values.extra && <small>{r.values.extra}</small>}
              <p>
                {r.values.totalPages
                  ? `${r.values.currentPage || "0"} of ${r.values.totalPages} pages · ${readingPercent(r.values.currentPage || "0", r.values.totalPages)}%`
                  : `${r.values.stage} · No page total recorded`}
              </p>
              {r.values.totalPages && (
                <progress
                  max="100"
                  value={readingPercent(
                    r.values.currentPage || "0",
                    r.values.totalPages,
                  )}
                  aria-label={`${r.values.title} reading progress`}
                />
              )}
              <div>
                <button type="button" disabled={busy} onClick={() => edit(r)}>
                  Edit progress
                </button>
                {r.values.stage !== "finished" ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void change(
                        r,
                        r.values.stage === "to read" ? "reading" : "finished",
                      )
                    }
                  >
                    {r.values.stage === "to read"
                      ? "Start reading"
                      : "Mark finished"}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void change(r, "reading")}
                  >
                    Read again
                  </button>
                )}
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void remove(r)}
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
        {!visible.length && <p>No books in this view yet.</p>}
        <More
          title={editing ? "Edit book" : "Add book"}
          hint={editing ? title : "A title, author, page progress and notes"}
          open={editing !== null}
        >
          <form onSubmit={(e) => void save(e)}>
            <label>
              Book title
              <input
                required
                maxLength={160}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>
            <label>
              Author or genre
              <input
                maxLength={500}
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
              />
            </label>
            <label>
              Current page
              <input
                type="number"
                min="0"
                max="100000"
                step="1"
                value={current}
                onChange={(e) => setCurrent(e.target.value)}
              />
            </label>
            <label>
              Total pages (optional)
              <input
                type="number"
                min="1"
                max="100000"
                step="1"
                value={total}
                onChange={(e) => setTotal(e.target.value)}
              />
            </label>
            <label>
              Status
              <select value={stage} onChange={(e) => setStage(e.target.value)}>
                <option value="to read">To read</option>
                <option value="reading">Reading</option>
                <option value="finished">Finished</option>
              </select>
            </label>
            <label>
              Notes
              <textarea
                rows={3}
                maxLength={3000}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </label>
            <button
              type="submit"
              disabled={
                busy ||
                !repo ||
                !title.trim() ||
                !Number.isInteger(Number(current)) ||
                Number(current) < 0 ||
                (total.trim() !== "" &&
                  (!Number.isInteger(Number(total)) ||
                    Number(total) < 1 ||
                    Number(current) > Number(total)))
              }
            >
              {editing ? "Save progress" : "Add to shelf"}
            </button>
            {editing && (
              <button type="button" onClick={clear}>
                Cancel edit
              </button>
            )}
          </form>
        </More>
        {loading && <p role="status">Loading books...</p>}
        {error && <p role="alert">{error}</p>}
      </section>
      <p className="warning">
        Private personal tracking. No reading purchases or third-party
        synchronization.
      </p>
    </section>
  );
}
