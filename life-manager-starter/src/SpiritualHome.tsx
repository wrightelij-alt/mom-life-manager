import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { User } from "firebase/auth";
import { db } from "./firebase";
import {
  createRecordsRepository,
  type StoredRecord,
} from "./recordsRepository";
import { PrayerIntentions } from "./PrayerIntentions";
import { Medallion, More } from "./calm";

export function SpiritualHome({ user }: { user: User }) {
  const [entries, setEntries] = useState<StoredRecord[]>([]);
  const [date, setDate] = useState(() =>
    new Date().toLocaleDateString("en-CA"),
  );
  const [reflection, setReflection] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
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
      setEntries(
        records.filter(
          (r) =>
            r.moduleId === "spiritual-reflection" &&
            r.workspaceId === "personal" &&
            typeof r.values?.title === "string",
        ),
      );
    } catch {
      setError("Unable to load reflections. Try again.");
    } finally {
      setLoading(false);
    }
  }, [user.uid]);
  useEffect(() => {
    void load();
  }, [load]);
  const clear = () => {
    setEditing(null);
    setReflection("");
    setDate(new Date().toLocaleDateString("en-CA"));
  };
  async function save(e: FormEvent) {
    e.preventDefault();
    if (
      !repo ||
      busy ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !reflection.trim() ||
      reflection.trim().length > 4000
    )
      return;
    setBusy(true);
    setError("");
    try {
      const values = { title: date, details: reflection.trim() };
      if (editing) await repo.update(editing, values);
      else
        await repo.create({
          moduleId: "spiritual-reflection",
          workspaceId: "personal",
          values,
        });
      clear();
      await load();
    } catch {
      setError("Could not save. Your reflection remains in the form.");
    } finally {
      setBusy(false);
    }
  }
  async function remove(entry: StoredRecord) {
    if (!repo || busy || !window.confirm("Delete this reflection?")) return;
    setBusy(true);
    setError("");
    try {
      await repo.remove(entry.id);
      if (editing === entry.id) clear();
      await load();
    } catch {
      setError("Delete failed. Please retry.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section aria-labelledby="spiritual-home-title">
      <h2 id="spiritual-home-title">Catholic Home</h2>
      <p>A quiet place for personal prayer, reflection, and intentions.</p>
      <Medallion
        feature="Today's reflection"
        count={loading ? "…" : entries.length}
        label="saved reflections"
        hint="What am I grateful for today? Who needs my prayers? What is one small act of love I can offer?"
      />
      {error && (
        <div className="panel" role="alert">
          <p>{error}</p>
          <button
            type="button"
            disabled={loading || busy}
            onClick={() => void load()}
          >
            Retry loading
          </button>
        </div>
      )}
      <More
        title={editing ? "Edit reflection" : "Write a reflection"}
        hint={editing ? date : "A date and your own words"}
        open={editing !== null}
      >
        <form className="panel" onSubmit={(e) => void save(e)}>
          <label>
            Date
            <input
              type="date"
              required
              value={date}
              disabled={busy}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
          <label>
            Reflection
            <textarea
              required
              rows={5}
              maxLength={4000}
              value={reflection}
              disabled={busy}
              onChange={(e) => setReflection(e.target.value)}
              placeholder="Write your personal reflection..."
            />
          </label>
          <button
            className="primary"
            type="submit"
            disabled={busy || !repo || !date || !reflection.trim()}
          >
            {busy ? "Saving..." : editing ? "Save changes" : "Save reflection"}
          </button>
          {editing && (
            <button type="button" disabled={busy} onClick={clear}>
              Cancel editing
            </button>
          )}
        </form>
      </More>
      <h3>Reflection journal {loading ? "" : `(${entries.length})`}</h3>
      {loading ? (
        <p role="status">Loading reflections...</p>
      ) : error && !entries.length ? (
        <p>Reflections are unavailable until loading succeeds.</p>
      ) : entries.length === 0 ? (
        <div className="panel">
          <p>No reflections saved yet. Start with today's reflection above.</p>
        </div>
      ) : (
        <div className="records">
          {entries.map((entry) => (
            <article className="panel" key={entry.id}>
              <h4>{entry.values.title}</h4>
              <p style={{ whiteSpace: "pre-wrap" }}>{entry.values.details}</p>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setEditing(entry.id);
                  setDate(entry.values.title);
                  setReflection(entry.values.details || "");
                }}
              >
                Edit
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void remove(entry)}
              >
                Delete
              </button>
            </article>
          ))}
        </div>
      )}
      <More title="Prayer intentions" hint="Older private intention list">
        <PrayerIntentions user={user} />
      </More>
      <p className="warning">
        Development preview. Use sample reflections only. Live Mass readings and
        calendar integrations are not connected; no readings are fabricated.
      </p>
    </section>
  );
}
