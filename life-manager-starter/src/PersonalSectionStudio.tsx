import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { User } from "firebase/auth";
import { db } from "./firebase";
import {
  createRecordsRepository,
  type StoredRecord,
} from "./recordsRepository";
import { Medallion, More } from "./calm";
import "./personal-section-studio.css";
export const personalSpecs = {
  "wish-lists": {
    title: "Wish Lists",
    feature: "Wish Lanterns",
    shape: "lanterns",
    measure: "Occasion or category",
    stages: ["wishing", "considering", "fulfilled"],
  },
  "travel-dashboard": {
    title: "Travel Dashboard",
    feature: "Journey Map",
    shape: "map",
    measure: "Destination",
    stages: ["dreaming", "planning", "visited"],
  },
  "packing-lists": {
    title: "Packing Lists",
    feature: "Open Suitcase",
    shape: "suitcase",
    measure: "Trip or bag",
    stages: ["to pack", "packed", "unpacked"],
  },
  "family-vacation": {
    title: "Family Vacation",
    feature: "Vacation Postcards",
    shape: "postcards",
    measure: "Destination or day",
    stages: ["idea", "booked", "remembered"],
  },
  "holiday-planner": {
    title: "Holiday Planner",
    feature: "Celebration Calendar",
    shape: "calendar",
    measure: "Holiday or date",
    stages: ["idea", "preparing", "celebrated"],
  },
  "christmas-center": {
    title: "Christmas Center",
    feature: "Advent Garland",
    shape: "garland",
    measure: "Week or occasion",
    stages: ["idea", "ready", "celebrated"],
  },
  "easter-and-lent": {
    title: "Easter and Lent",
    feature: "Seasonal Reflection Path",
    shape: "path",
    measure: "Season or date",
    stages: ["considering", "preparing", "remembered"],
  },
  "personal-dashboard": {
    title: "Personal Dashboard",
    feature: "Personal Compass",
    shape: "compass",
    measure: "Area of life",
    stages: ["on my mind", "in progress", "settled"],
  },
  "gratitude-journal": {
    title: "Gratitude Journal",
    feature: "Gratitude Leaves",
    shape: "leaves",
    measure: "Date or theme",
    stages: ["written", "revisited", "treasured"],
  },
  "reading-tracker": {
    title: "Reading Tracker",
    feature: "Reading Bookshelf",
    shape: "bookshelf",
    measure: "Author or genre",
    stages: ["to read", "reading", "finished"],
  },
  hobbies: {
    title: "Hobbies",
    feature: "Creative Palette",
    shape: "palette",
    measure: "Supplies or interest",
    stages: ["curious", "practicing", "enjoyed"],
  },
  "bucket-list": {
    title: "Bucket List",
    feature: "Dream Constellation",
    shape: "stars",
    measure: "Location or theme",
    stages: ["dream", "planning", "experienced"],
  },
  "date-night-planner": {
    title: "Date Night Planner",
    feature: "Date Night Carousel",
    shape: "carousel",
    measure: "Place or occasion",
    stages: ["idea", "planned", "enjoyed"],
  },
  "marriage-goals": {
    title: "Marriage Goals",
    feature: "Shared Growth Rings",
    shape: "rings",
    measure: "Shared intention",
    stages: ["idea", "practicing", "celebrated"],
  },
  "personal-learning": {
    title: "Personal Learning",
    feature: "Learning Ladder",
    shape: "ladder",
    measure: "Subject or resource",
    stages: ["curious", "learning", "applied"],
  },
} as const;
export type PersonalKind = keyof typeof personalSpecs;
export function personalStageCount(rows: StoredRecord[], stage: string) {
  return rows.filter((r) => r.values.stage === stage).length;
}
export function nextPersonalStage(stages: readonly string[], stage: string) {
  const index = stages.indexOf(stage);
  return index < 0
    ? stages[0]
    : index === stages.length - 1
      ? null
      : stages[index + 1];
}
export function filterPersonalEntries(
  rows: StoredRecord[],
  query: string,
  view: "all" | "active" | "final",
  finalStage: string,
) {
  const term = query.trim().toLocaleLowerCase();
  return rows
    .filter(
      (r) =>
        (!term ||
          [r.values.title, r.values.extra, r.values.notes].some((v) =>
            (v || "").toLocaleLowerCase().includes(term),
          )) &&
        (view === "all" ||
          (r.values.stage === finalStage) === (view === "final")),
    )
    .sort(
      (a, b) =>
        (a.values.date || "9999-99-99").localeCompare(
          b.values.date || "9999-99-99",
        ) || a.values.title.localeCompare(b.values.title),
    );
}
export function PersonalSectionStudio({
  user,
  kind,
}: {
  user: User;
  kind: PersonalKind;
}) {
  const spec = personalSpecs[kind],
    moduleId = "personal-" + kind;
  const [rows, setRows] = useState<StoredRecord[]>([]),
    [selected, setSelected] = useState<string | null>(null),
    [title, setTitle] = useState(""),
    [extra, setExtra] = useState(""),
    [notes, setNotes] = useState(""),
    [date, setDate] = useState(""),
    [stage, setStage] = useState<string>(spec.stages[0]),
    [editing, setEditing] = useState<string | null>(null),
    [busy, setBusy] = useState(false),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  const [query, setQuery] = useState(""),
    [view, setView] = useState<"all" | "active" | "final">("active");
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
      const items = await createRecordsRepository(db, user.uid).list();
      setRows(
        items.filter(
          (r) => r.moduleId === moduleId && r.workspaceId === "personal",
        ),
      );
    } catch {
      setError("Could not load saved entries.");
    } finally {
      setLoading(false);
    }
  }, [user.uid, moduleId]);
  useEffect(() => {
    void reload();
  }, [reload]);
  const visible = filterPersonalEntries(
    rows,
    query,
    view,
    spec.stages[spec.stages.length - 1],
  );
  const active = visible.find((r) => r.id === selected) || visible[0];
  const clear = () => {
    setEditing(null);
    setTitle("");
    setExtra("");
    setNotes("");
    setDate("");
    setStage(spec.stages[0]);
  };
  const edit = (r: StoredRecord) => {
    setEditing(r.id);
    setTitle(r.values.title || "");
    setExtra(r.values.extra || "");
    setNotes(r.values.notes || "");
    setDate(r.values.date || "");
    setStage(
      spec.stages.includes(r.values.stage as never)
        ? r.values.stage
        : spec.stages[0],
    );
  };
  async function save(e: FormEvent) {
    e.preventDefault();
    if (!repo || busy || !title.trim()) return;
    setBusy(true);
    setError("");
    try {
      const values = { title: title.trim(), extra, notes, date, stage };
      if (editing)
        await repo.update(editing, {
          ...rows.find((r) => r.id === editing)?.values,
          ...values,
        });
      else await repo.create({ moduleId, workspaceId: "personal", values });
      clear();
      await reload();
    } catch {
      setError("Save failed. Your form is preserved.");
    } finally {
      setBusy(false);
    }
  }
  async function advance(r: StoredRecord, next: string) {
    if (!repo || busy) return;
    setBusy(true);
    try {
      await repo.update(r.id, { ...r.values, stage: next });
      await reload();
    } catch {
      setError("Could not update progress.");
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    if (!repo || !active || busy || !window.confirm("Delete this entry?"))
      return;
    setBusy(true);
    try {
      await repo.remove(active.id);
      setSelected(null);
      if (editing === active.id) clear();
      await reload();
    } catch {
      setError("Delete failed.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className={"personal-studio personal-" + spec.shape}>
      <header>
        <p className="eyebrow">Personal · private</p>
        <h1>{spec.title}</h1>
        <p>A softer place to keep the details that matter.</p>
      </header>
      {error && <p role="alert">{error}</p>}
      <section className="personal-center" aria-label={spec.feature}>
        <Medallion
          feature={spec.feature}
          count={rows.length}
          label="saved entries"
          hint="Pick one card to keep it in focus."
        />
        <div className="personal-stages">
          {spec.stages.map((s) => (
            <div key={s}>
              <strong>{personalStageCount(rows, s)}</strong>
              <span>{s}</span>
            </div>
          ))}
        </div>
        <div className="personal-collection">
          {visible.map((r, i) => (
            <button
              type="button"
              key={r.id}
              aria-pressed={active?.id === r.id}
              onClick={() => setSelected(r.id)}
            >
              <span aria-hidden="true">
                {spec.shape === "stars"
                  ? "✧"
                  : spec.shape === "leaves"
                    ? "❧"
                    : spec.shape === "garland"
                      ? "✿"
                      : spec.shape === "rings"
                        ? "◌"
                        : i + 1}
              </span>
              <strong>{r.values.title}</strong>
              <small>{r.values.date || r.values.extra || r.values.stage}</small>
            </button>
          ))}
        </div>
        {!visible.length && (
          <p>
            {rows.length
              ? "No entries match this view."
              : "Start with one " + spec.title.toLowerCase() + " entry."}
          </p>
        )}
        {active && (
          <article className="personal-selected" aria-live="polite">
            <p className="eyebrow">In focus</p>
            <h3>{active.values.title}</h3>
            <p>{active.values.extra}</p>
            <p className="personal-notes">{active.values.notes}</p>
            <p>{active.values.stage}</p>
            {nextPersonalStage(spec.stages, active.values.stage) ? (
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  void advance(
                    active,
                    nextPersonalStage(spec.stages, active.values.stage)!,
                  )
                }
              >
                Move to {nextPersonalStage(spec.stages, active.values.stage)} →
              </button>
            ) : (
              <button
                type="button"
                disabled={busy}
                onClick={() => void advance(active, spec.stages[0])}
              >
                Reopen entry
              </button>
            )}
            <button type="button" disabled={busy} onClick={() => edit(active)}>
              Edit
            </button>
            <button type="button" disabled={busy} onClick={() => void remove()}>
              Delete
            </button>
          </article>
        )}
      </section>
      <More
        title={editing ? "Edit entry" : "Add a new entry"}
        hint={editing ? title : "A title, a note and one stage"}
        open={editing !== null}
      >
      <form className="personal-editor" onSubmit={(e) => void save(e)}>
        <label>
          Title
          <input
            required
            maxLength={160}
            value={title}
            disabled={busy}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>
        <label>
          {spec.measure}
          <input
            maxLength={500}
            value={extra}
            disabled={busy}
            onChange={(e) => setExtra(e.target.value)}
          />
        </label>
        <label>
          Notes
          <textarea
            rows={4}
            maxLength={3000}
            value={notes}
            disabled={busy}
            onChange={(e) => setNotes(e.target.value)}
          />
        </label>
        <label>
          Optional date
          <input
            type="date"
            value={date}
            disabled={busy}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
        <label>
          Stage
          <select
            value={stage}
            disabled={busy}
            onChange={(e) => setStage(e.target.value)}
          >
            {spec.stages.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          className="primary"
          disabled={busy || !repo || !title.trim()}
        >
          {busy ? "Saving..." : editing ? "Save changes" : "Save entry"}
        </button>
        {editing && (
          <button type="button" disabled={busy} onClick={clear}>
            Cancel edit
          </button>
        )}
      </form>
      </More>
      <More
        title="Find or filter entries"
        hint={`Showing ${visible.length} of ${rows.length} entries`}
      >
        <div className="personal-filters">
          <label>
            Find an entry
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search plans and notes"
            />
          </label>
          <label>
            Show
            <select
              value={view}
              onChange={(e) =>
                setView(e.target.value as "all" | "active" | "final")
              }
            >
              <option value="active">In progress</option>
              <option value="final">Final stage</option>
              <option value="all">All entries</option>
            </select>
          </label>
        </div>
      </More>
      {loading && <p role="status">Loading...</p>}
      <p className="warning">
        Private pre-release planning. No booking, checkout, external account
        connection or shared family access.
      </p>
    </section>
  );
}
