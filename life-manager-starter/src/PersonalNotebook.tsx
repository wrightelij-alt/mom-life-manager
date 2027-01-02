import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { User } from "firebase/auth";
import { db } from "./firebase";
import {
  createRecordsRepository,
  type StoredRecord,
} from "./recordsRepository";
import { More } from "./calm";
import "./personal-notebook.css";
export function searchNotes(items: StoredRecord[], query: string) {
  const q = query.trim().toLocaleLowerCase();
  return (
    q
      ? items.filter((r) =>
          `${r.values.title || ""} ${r.values.details || ""}`
            .toLocaleLowerCase()
            .includes(q),
        )
      : items
  )
    .slice()
    .sort(
      (a, b) =>
        Number(b.values.pinned === "true") -
          Number(a.values.pinned === "true") ||
        a.values.title.localeCompare(b.values.title),
    );
}
export function PersonalNotebook({ user }: { user: User }) {
  const [items, setItems] = useState<StoredRecord[]>([]),
    [selected, setSelected] = useState<string | null>(null),
    [query, setQuery] = useState(""),
    [title, setTitle] = useState(""),
    [details, setDetails] = useState(""),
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
      const rows = await createRecordsRepository(db, user.uid).list();
      setItems(
        rows.filter(
          (r) => r.moduleId === "notes" && r.workspaceId === "personal",
        ),
      );
    } catch {
      setError("Could not load notes.");
    } finally {
      setLoading(false);
    }
  }, [user.uid]);
  useEffect(() => {
    void reload();
  }, [reload]);
  const visible = searchNotes(items, query);
  const active = visible.find((r) => r.id === selected) || visible[0];
  const clear = () => {
    setEditing(null);
    setTitle("");
    setDetails("");
  };
  const edit = (r: StoredRecord) => {
    setEditing(r.id);
    setTitle(r.values.title || "");
    setDetails(r.values.details || "");
  };
  async function save(e: FormEvent) {
    e.preventDefault();
    if (!repo || busy || !title.trim()) return;
    setBusy(true);
    setError("");
    try {
      if (editing)
        await repo.update(editing, {
          ...items.find((r) => r.id === editing)?.values,
          title: title.trim(),
          details,
        });
      else
        await repo.create({
          moduleId: "notes",
          workspaceId: "personal",
          values: { title: title.trim(), details, pinned: "false" },
        });
      clear();
      await reload();
    } catch {
      setError("Save failed. Your writing is preserved.");
    } finally {
      setBusy(false);
    }
  }
  async function togglePin(r: StoredRecord) {
    if (!repo || busy) return;
    setBusy(true);
    setError("");
    try {
      await repo.update(r.id, {
        ...r.values,
        pinned: r.values.pinned === "true" ? "false" : "true",
      });
      await reload();
    } catch {
      setError("Could not update pin.");
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    if (!repo || !active || busy || !window.confirm("Delete this note?"))
      return;
    setBusy(true);
    try {
      await repo.remove(active.id);
      setSelected(null);
      if (editing === active.id) clear();
      await reload();
    } catch {
      setError("Could not delete note.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="personal-notebook">
      <header>
        <p className="eyebrow">Personal · private</p>
        <h1>Notes</h1>
        <p>
          A quiet notebook for ideas and information, with your current page at
          the center. Pin frequently used pages to keep them at the top.
        </p>
      </header>
      {error && <p role="alert">{error}</p>}
      <label className="notebook-search">
        Find a page
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search titles and writing"
        />
      </label>
      <div className="notebook-spread">
        <nav aria-label="Notebook pages">
          <h2>Pages · {visible.length}</h2>
          {visible.map((r) => (
            <button
              type="button"
              key={r.id}
              aria-current={active?.id === r.id ? "page" : undefined}
              onClick={() => setSelected(r.id)}
            >
              {r.values.pinned === "true" ? "★ " : ""}
              {r.values.title}
            </button>
          ))}
          {!visible.length && (
            <p>
              {items.length ? "No matching pages." : "Your notebook is ready."}
            </p>
          )}
        </nav>
        <article aria-live="polite">
          <p className="eyebrow">Open page</p>
          <h2>{active?.values.title || "A fresh page"}</h2>
          <p className="notebook-writing">
            {active?.values.details ||
              "Choose a page or write a new note below."}
          </p>
          {active && (
            <div className="notebook-actions">
              <button
                type="button"
                disabled={busy}
                aria-pressed={active.values.pinned === "true"}
                onClick={() => void togglePin(active)}
              >
                {active.values.pinned === "true" ? "Unpin page" : "Pin page"}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => edit(active)}
              >
                Edit page
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void remove()}
              >
                Delete page
              </button>
            </div>
          )}
        </article>
      </div>
      <More
        title={editing ? "Edit page" : "New page"}
        hint={editing ? title : "Add a page to your notebook"}
        open={editing !== null}
      >
        <form
          className="personal-notebook-editor"
          onSubmit={(e) => void save(e)}
        >
          <label>
            Title
            <input
              required
              maxLength={160}
              disabled={busy}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
          <label>
            Writing
            <textarea
              rows={8}
              maxLength={10000}
              disabled={busy}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
            />
          </label>
          <button
            className="primary"
            disabled={busy || !repo || !title.trim()}
            type="submit"
          >
            {busy ? "Saving..." : editing ? "Save changes" : "Save page"}
          </button>
          {editing && (
            <button type="button" disabled={busy} onClick={clear}>
              Cancel edit
            </button>
          )}
        </form>
      </More>
      {loading && <p role="status">Loading notes...</p>}
      <p className="warning">
        Pre-release workspace. Do not enter sensitive information.
      </p>
    </section>
  );
}
