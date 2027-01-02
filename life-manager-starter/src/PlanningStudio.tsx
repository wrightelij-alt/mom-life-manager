import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { User } from "firebase/auth";
import { db } from "./firebase";
import {
  createRecordsRepository,
  type StoredRecord,
} from "./recordsRepository";
import { PlanningTaskBridge } from "./PlanningTaskBridge";
import { Medallion, More } from "./calm";
import "./planning-studio.css";
export type PlanningKind = "projects" | "goals" | "habits" | "routines";
export const planningKinds: Record<
  PlanningKind,
  {
    title: string;
    feature: string;
    hint: string;
    measure: string;
    stages: readonly string[];
  }
> = {
  projects: {
    title: "Projects",
    feature: "Milestone River",
    hint: "Follow the next step of each project.",
    measure: "Project or area",
    stages: ["idea", "active", "finished"],
  },
  goals: {
    title: "Goals",
    feature: "Growth Horizon",
    hint: "Keep progress visible without pressure.",
    measure: "Why it matters",
    stages: ["dreaming", "working", "reached"],
  },
  habits: {
    title: "Habit Tracker",
    feature: "Habit Garden",
    hint: "Record practices gently, without streak pressure.",
    measure: "Frequency note",
    stages: ["trying", "practicing", "established"],
  },
  routines: {
    title: "Routines",
    feature: "Routine Loop",
    hint: "Arrange a repeatable rhythm and mark steps ready.",
    measure: "Time or context",
    stages: ["draft", "ready", "in use"],
  },
};
export function stageCount(items: StoredRecord[], stage: string) {
  return items.filter((r) => r.values.stage === stage).length;
}
export function nextPlanningStage(
  stages: readonly string[],
  current: string,
): string | null {
  const index = stages.indexOf(current);
  return index < 0
    ? stages[0] || null
    : index === stages.length - 1
      ? null
      : stages[index + 1];
}
export function filterPlans(
  items: StoredRecord[],
  query: string,
  progress: "all" | "open" | "complete",
  finalStage: string,
) {
  const term = query.trim().toLocaleLowerCase();
  return items.filter(
    (r) =>
      (!term ||
        [r.values.title, r.values.extra, r.values.notes].some((value) =>
          (value || "").toLocaleLowerCase().includes(term),
        )) &&
      (progress === "all" ||
        (r.values.stage === finalStage) === (progress === "complete")),
  );
}
export function PlanningStudio({
  user,
  kind,
  onNavigate,
}: {
  user: User;
  kind: PlanningKind;
  onNavigate?: (page: string) => void;
}) {
  const spec = planningKinds[kind],
    moduleId = "planning-" + kind;
  const [items, setItems] = useState<StoredRecord[]>([]),
    [allRows, setAllRows] = useState<StoredRecord[]>([]),
    [selected, setSelected] = useState<string | null>(null),
    [title, setTitle] = useState(""),
    [extra, setExtra] = useState(""),
    [notes, setNotes] = useState(""),
    [stage, setStage] = useState(spec.stages[0]),
    [editing, setEditing] = useState<string | null>(null),
    [busy, setBusy] = useState(false),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  const [query, setQuery] = useState(""),
    [progress, setProgress] = useState<"all" | "open" | "complete">("open");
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
      setAllRows(rows.filter((r) => r.workspaceId === "personal"));
      setItems(
        rows.filter(
          (r) => r.moduleId === moduleId && r.workspaceId === "personal",
        ),
      );
    } catch {
      setError("Could not load saved plans.");
    } finally {
      setLoading(false);
    }
  }, [user.uid, moduleId]);
  useEffect(() => {
    void reload();
  }, [reload]);
  const visible = filterPlans(
    items,
    query,
    progress,
    spec.stages[spec.stages.length - 1],
  );
  const active = visible.find((r) => r.id === selected) || visible[0];
  const clear = () => {
    setEditing(null);
    setTitle("");
    setExtra("");
    setNotes("");
    setStage(spec.stages[0]);
  };
  const edit = (r: StoredRecord) => {
    setEditing(r.id);
    setTitle(r.values.title || "");
    setExtra(r.values.extra || "");
    setNotes(r.values.notes || "");
    setStage(
      spec.stages.includes(r.values.stage) ? r.values.stage : spec.stages[0],
    );
  };
  async function save(e: FormEvent) {
    e.preventDefault();
    if (!repo || busy || !title.trim()) return;
    setBusy(true);
    setError("");
    try {
      const values = { title: title.trim(), extra, notes, stage };
      if (editing)
        await repo.update(editing, {
          ...items.find((r) => r.id === editing)?.values,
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
    if (!repo || busy || !spec.stages.includes(next)) return;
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
    if (
      !repo ||
      !active ||
      busy ||
      !window.confirm("Delete this entry? Linked tasks will remain in Tasks.")
    )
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
    <section className={"planning-studio planning-" + kind}>
      <header>
        <p className="eyebrow">Personal planning</p>
        <h1>{spec.title}</h1>
        <p>{spec.hint}</p>
      </header>
      {error && <p role="alert">{error}</p>}
      <section className="planning-center" aria-label={spec.feature}>
        <Medallion
          feature={spec.feature}
          count={items.length}
          label="saved entries"
          hint="Pick one card to keep it in focus."
        />
        <div className="planning-stages">
          {spec.stages.map((s, i) => (
            <div key={s}>
              <strong>{stageCount(items, s)}</strong>
              <span>{s}</span>
              <small>
                {kind === "projects"
                  ? "Milestone " + (i + 1)
                  : kind === "goals"
                    ? "Horizon " + (i + 1)
                    : kind === "habits"
                      ? "Growth " + (i + 1)
                      : "Loop " + (i + 1)}
              </small>
            </div>
          ))}
        </div>
        <div className={"planning-entries planning-entries-" + kind}>
          {visible.map((r, i) => (
            <button
              type="button"
              key={r.id}
              aria-pressed={active?.id === r.id}
              onClick={() => setSelected(r.id)}
            >
              <span aria-hidden="true">
                {kind === "habits"
                  ? "✿"
                  : kind === "goals"
                    ? "✧"
                    : kind === "routines"
                      ? "↻"
                      : i + 1}
              </span>
              <strong>{r.values.title}</strong>
              <small>{r.values.extra || r.values.stage}</small>
            </button>
          ))}
        </div>
        {!visible.length && (
          <p>
            {items.length
              ? "No entries match this view. Change the filters to see other plans."
              : `Begin with one small ${kind === "habits" ? "practice" : kind === "routines" ? "step" : kind === "projects" ? "milestone" : "goal"}.`}
          </p>
        )}
        {active && (
          <article className="planning-selected" aria-live="polite">
            <p className="eyebrow">Selected</p>
            <h3>{active.values.title}</h3>
            <p>{active.values.notes}</p>
            <p>{active.values.stage}</p>
            {nextPlanningStage(spec.stages, active.values.stage) ? (
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  void advance(
                    active,
                    nextPlanningStage(spec.stages, active.values.stage)!,
                  )
                }
              >
                Move to {nextPlanningStage(spec.stages, active.values.stage)} →
              </button>
            ) : (
              <button
                type="button"
                disabled={busy}
                onClick={() => void advance(active, spec.stages[0])}
              >
                Reopen from first stage
              </button>
            )}
            <button type="button" disabled={busy} onClick={() => edit(active)}>
              Edit
            </button>
            <button type="button" disabled={busy} onClick={() => void remove()}>
              Delete
            </button>
            {["projects", "goals"].includes(kind) && (
              <PlanningTaskBridge
                key={active.id}
                user={user}
                plan={active}
                records={allRows}
                onChanged={reload}
                onNavigate={onNavigate}
              />
            )}
          </article>
        )}
      </section>
      <More
        title={editing ? "Edit entry" : "Add a new entry"}
        hint={editing ? title : "A title, a note and one stage"}
        open={editing !== null}
      >
      <form className="planning-editor" onSubmit={(e) => void save(e)}>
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
        title="Find or filter plans"
        hint={`Showing ${visible.length} of ${items.length} entries`}
      >
        <div className="planning-filters">
          <label>
            Find a plan
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title or notes"
            />
          </label>
          <label>
            Show
            <select
              value={progress}
              onChange={(e) =>
                setProgress(e.target.value as "all" | "open" | "complete")
              }
            >
              <option value="open">In progress</option>
              <option value="complete">Final stage</option>
              <option value="all">All entries</option>
            </select>
          </label>
        </div>
      </More>
      {loading && <p role="status">Loading...</p>}
      <p className="warning">
        Personal, owner-scoped planning only. No automatic reminders or external
        synchronization.
      </p>
    </section>
  );
}
