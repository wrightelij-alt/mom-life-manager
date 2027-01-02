import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { User } from "firebase/auth";
import { db } from "./firebase";
import {
  createRecordsRepository,
  type RecordValues,
  type StoredRecord,
} from "./recordsRepository";
import { Medallion, More } from "./calm";
import "./family-studio.css";
export const familySpecs = {
  "family-hub": {
    title: "Family Hub",
    feature: "Family Constellation",
    measure: "Area of family life",
    shape: "orbit",
    stages: ["on radar", "in motion", "settled"],
  },
  "child-profiles": {
    title: "Child Profiles",
    feature: "Growing Chapters",
    measure: "Nickname or interest",
    shape: "chapters",
    stages: ["noted", "updated", "celebrated"],
  },
  "husband-hub": {
    title: "Husband Hub",
    feature: "Shared-Life Compass",
    measure: "Shared priority",
    shape: "compass",
    stages: ["idea", "planned", "done"],
  },
  chores: {
    title: "Chores",
    feature: "Helping Hands Path",
    measure: "Room or person nickname",
    shape: "path",
    stages: ["to do", "working", "done"],
  },
  "allowance-and-rewards": {
    title: "Allowance and Rewards",
    feature: "Reward Stars",
    measure: "Nonfinancial reward note",
    shape: "stars",
    stages: ["goal", "earned", "celebrated"],
  },
  "family-meetings": {
    title: "Family Meetings",
    feature: "Conversation Circle",
    measure: "Meeting date or topic",
    shape: "circle",
    stages: ["agenda", "discussed", "followed up"],
  },
  "family-traditions": {
    title: "Family Traditions",
    feature: "Tradition Garland",
    measure: "Season or occasion",
    shape: "garland",
    stages: ["idea", "planned", "remembered"],
  },
  "gift-planner": {
    title: "Gift Planner",
    feature: "Gift Ribbon",
    measure: "Recipient nickname or occasion",
    shape: "ribbon",
    stages: ["idea", "prepared", "given"],
  },
  "family-activities": {
    title: "Family Activities",
    feature: "Adventure Trail",
    measure: "Location or occasion",
    shape: "trail",
    stages: ["idea", "scheduled", "enjoyed"],
  },
} as const;
export type FamilyKind = keyof typeof familySpecs;
export function familyStageCount(items: StoredRecord[], stage: string) {
  return items.filter((r) => r.values.stage === stage).length;
}
export function nextFamilyStage(stages: readonly string[], stage: string) {
  const i = stages.indexOf(stage);
  return i < 0 ? stages[0] : i === stages.length - 1 ? null : stages[i + 1];
}
export function filterFamilyEntries(
  items: StoredRecord[],
  query: string,
  show: "all" | "active" | "final",
  finalStage: string,
) {
  const term = query.trim().toLocaleLowerCase();
  return items.filter(
    (r) =>
      (!term ||
        [r.values.title, r.values.extra, r.values.notes, r.values.date].some(
          (v) => (v || "").toLocaleLowerCase().includes(term),
        )) &&
      (show === "all" ||
        (r.values.stage === finalStage) === (show === "final")),
  );
}
/** Accept only a real calendar date; impossible dates such as 2027-02-30 are cleared. */
export function validFamilyDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number),
    parsed = new Date(y, m - 1, d);
  return (
    parsed.getFullYear() === y &&
    parsed.getMonth() === m - 1 &&
    parsed.getDate() === d
  );
}
/** Build the values saved by Family Studio. Only Family Activities keeps a planned date. */
export function familyEntryValues(
  input: {
    title: string;
    extra: string;
    notes: string;
    stage: string;
    date?: string;
  },
  dated: boolean,
): RecordValues {
  const values: RecordValues = {
    title: input.title.trim(),
    extra: input.extra,
    notes: input.notes,
    stage: input.stage,
  };
  if (dated) {
    const date = (input.date || "").trim();
    values.date = validFamilyDate(date) ? date : "";
  }
  return values;
}
export function FamilyStudio({
  user,
  kind,
  onNavigate,
}: {
  user: User;
  kind: FamilyKind;
  onNavigate?: (page: string) => void;
}) {
  const spec = familySpecs[kind],
    moduleId = "family-" + kind,
    dated = kind === "family-activities";
  const [items, setItems] = useState<StoredRecord[]>([]),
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
    [show, setShow] = useState<"all" | "active" | "final">("active");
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
          (r) => r.moduleId === moduleId && r.workspaceId === "personal",
        ),
      );
    } catch {
      setError("Could not load private family plans.");
    } finally {
      setLoading(false);
    }
  }, [user.uid, moduleId]);
  useEffect(() => {
    void reload();
  }, [reload]);
  const visible = filterFamilyEntries(
    items,
    query,
    show,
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
      const values = familyEntryValues(
        { title, extra, notes, stage, date },
        dated,
      );
      if (editing)
        await repo.update(editing, {
          ...(items.find((r) => r.id === editing)?.values || {}),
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
    setError("");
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
    setError("");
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
    <section className={"family-studio family-" + spec.shape}>
      <header>
        <p className="eyebrow">Private family organization</p>
        <h1>{spec.title}</h1>
        <p>Keep meaningful family plans together, without shared accounts.</p>
        {dated && onNavigate && (
          <button type="button" onClick={() => onNavigate("master-calendar")}>
            Open Master Calendar →
          </button>
        )}
      </header>
      {error && <p role="alert">{error}</p>}
      <section className="family-center" aria-label={spec.feature}>
        <Medallion
          feature={spec.feature}
          count={items.length}
          label="saved entries"
          hint="Pick one card to keep it in focus."
        />
        <div className="family-progress">
          {spec.stages.map((s) => (
            <div key={s}>
              <strong>{familyStageCount(items, s)}</strong>
              <span>{s}</span>
            </div>
          ))}
        </div>
        <div className="family-collection">
          {visible.map((r, i) => (
            <button
              type="button"
              key={r.id}
              aria-pressed={active?.id === r.id}
              onClick={() => setSelected(r.id)}
            >
              <span aria-hidden="true">
                {spec.shape === "stars"
                  ? "✦"
                  : spec.shape === "garland"
                    ? "❀"
                    : spec.shape === "circle"
                      ? "◌"
                      : spec.shape === "ribbon"
                        ? "❧"
                        : i + 1}
              </span>
              <strong>{r.values.title}</strong>
              <small>
                {r.values.date ? `${r.values.date} · ` : ""}
                {r.values.extra || r.values.stage}
              </small>
            </button>
          ))}
        </div>
        {!visible.length && (
          <p>
            {items.length
              ? "No entries match this view."
              : "Your first " +
                spec.title.toLowerCase() +
                " entry can begin here."}
          </p>
        )}
        {active && (
          <article className="family-selected" aria-live="polite">
            <p className="eyebrow">Selected</p>
            <h3>{active.values.title}</h3>
            {active.values.extra && (
              <p>
                <small>
                  {spec.measure}: {active.values.extra}
                </small>
              </p>
            )}
            {dated && active.values.date && (
              <p>
                <small>
                  Planned for{" "}
                  <time dateTime={active.values.date}>
                    {active.values.date}
                  </time>
                </small>
              </p>
            )}
            <p>{active.values.notes}</p>
            <p>{active.values.stage}</p>
            {nextFamilyStage(spec.stages, active.values.stage) ? (
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  void advance(
                    active,
                    nextFamilyStage(spec.stages, active.values.stage)!,
                  )
                }
              >
                Move to {nextFamilyStage(spec.stages, active.values.stage)} →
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
        className="family-add"
      >
      <form className="family-editor" onSubmit={(e) => void save(e)}>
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
        {dated && (
          <label>
            Planned date (optional)
            <input
              type="date"
              value={date}
              disabled={busy}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
        )}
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
        hint={`Showing ${visible.length} of ${items.length} entries`}
      >
        <div className="family-filters">
          <label>
            Find an entry
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search family plans"
            />
          </label>
          <label>
            Show
            <select
              value={show}
              onChange={(e) =>
                setShow(e.target.value as "all" | "active" | "final")
              }
            >
              <option value="active">Still in progress</option>
              <option value="final">Final stage</option>
              <option value="all">All entries</option>
            </select>
          </label>
        </div>
      </More>
      {loading && <p role="status">Loading...</p>}
      <p className="warning">
        Owner-only records. Do not enter sensitive information or create shared
        family accounts.
      </p>
    </section>
  );
}
