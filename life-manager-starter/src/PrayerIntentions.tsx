import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { User } from "firebase/auth";
import { db } from "./firebase";
import {
  createRecordsRepository,
  type StoredRecord,
} from "./recordsRepository";
import { Medallion, More } from "./calm";

export function PrayerIntentions({ user }: { user: User }) {
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<StoredRecord[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const repo = db ? createRecordsRepository(db, user.uid) : null;
  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    if (!db) {
      setError("Database is not configured.");
      setLoading(false);
      return;
    }
    try {
      const rows = await createRecordsRepository(db, user.uid).list();
      setItems(
        rows.filter(
          (r) =>
            r.moduleId === "prayers" &&
            r.workspaceId === "personal" &&
            typeof r.values?.title === "string",
        ),
      );
    } catch {
      setError(
        "Could not load prayer intentions. Your saved data has not been changed.",
      );
    } finally {
      setLoading(false);
    }
  }, [user.uid]);
  useEffect(() => {
    void reload();
  }, [reload]);
  const resetForm = () => {
    setEditing(null);
    setTitle("");
    setNotes("");
  };
  async function save(event: FormEvent) {
    event.preventDefault();
    const cleanTitle = title.trim();
    const cleanNotes = notes.trim();
    if (
      !repo ||
      busy ||
      !cleanTitle ||
      cleanTitle.length > 160 ||
      cleanNotes.length > 2000
    )
      return;
    setBusy(true);
    setError("");
    try {
      const values = { title: cleanTitle, details: cleanNotes };
      if (editing) await repo.update(editing, values);
      else
        await repo.create({
          moduleId: "prayers",
          workspaceId: "personal",
          values,
        });
      resetForm();
      await reload();
    } catch {
      setError("Save failed. Your form has been preserved. Please retry.");
    } finally {
      setBusy(false);
    }
  }
  async function remove(item: StoredRecord) {
    if (!repo || busy || !window.confirm("Delete this prayer intention?"))
      return;
    setBusy(true);
    setError("");
    try {
      await repo.remove(item.id);
      if (editing === item.id) resetForm();
      await reload();
    } catch {
      setError("Delete failed. Please retry.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section aria-labelledby="prayer-heading">
      <h2 id="prayer-heading">Prayer intentions</h2>
      <p>
        Keep track of personal intentions and return to them whenever you pray.
      </p>
      <Medallion
        feature="Prayer intentions"
        count={loading ? "…" : items.length}
        label="saved intentions"
        hint="Keep the people and needs you carry close, and return to them whenever you pray."
      />
      {error && (
        <div role="alert" className="panel">
          <p>{error}</p>
          <button
            type="button"
            disabled={loading || busy}
            onClick={() => void reload()}
          >
            Retry loading
          </button>
        </div>
      )}
      <More
        title={editing ? "Edit intention" : "Add an intention"}
        hint={editing ? title : "A short intention and optional notes"}
        open={editing !== null}
      >
        <form className="panel" onSubmit={(e) => void save(e)}>
          <label>
            Intention
            <input
              required
              maxLength={160}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={busy}
              placeholder="What would you like to pray for?"
            />
          </label>
          <label>
            Notes (optional)
            <textarea
              maxLength={2000}
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              disabled={busy}
            />
          </label>
          <div>
            <button
              className="primary"
              type="submit"
              disabled={
                busy || !repo || !title.trim() || notes.trim().length > 2000
              }
            >
              {busy ? "Saving..." : editing ? "Save changes" : "Add intention"}
            </button>
            {editing && (
              <button type="button" disabled={busy} onClick={resetForm}>
                Cancel editing
              </button>
            )}
          </div>
        </form>
      </More>
      <h3>Saved intentions {loading ? "" : `(${items.length})`}</h3>
      {loading ? (
        <p role="status">Loading intentions...</p>
      ) : error && !items.length ? (
        <p>Unable to display intentions until loading succeeds.</p>
      ) : items.length === 0 ? (
        <div className="panel">
          <p>No intentions saved yet. Add your first intention above.</p>
        </div>
      ) : (
        <div className="records">
          {items.map((item) => (
            <article className="panel" key={item.id}>
              <strong>{String(item.values.title)}</strong>
              {item.values.details && (
                <p style={{ whiteSpace: "pre-wrap" }}>
                  {String(item.values.details)}
                </p>
              )}
              <div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setEditing(item.id);
                    setTitle(String(item.values.title));
                    setNotes(String(item.values.details || ""));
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
              </div>
            </article>
          ))}
        </div>
      )}
      <p className="warning">
        Private personal intentions only. Pre-release testing: use sample
        information and avoid confidential details about others.
      </p>
    </section>
  );
}
