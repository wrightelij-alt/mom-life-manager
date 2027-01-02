import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { User } from "firebase/auth";
import { db } from "./firebase";
import {
  createRecordsRepository,
  type StoredRecord,
} from "./recordsRepository";
import { More } from "./calm";
import { ThemedCenterpiece } from "./themed-centerpiece";
import "./personal-learning.css";

const moduleId = "personal-personal-learning";
type Step = { label: string; done: boolean };
export function readSteps(value: string | undefined): Step[] {
  try {
    const data: unknown = JSON.parse(value || "[]");
    return Array.isArray(data)
      ? data
          .filter(
            (x): x is Step =>
              typeof x === "object" &&
              x !== null &&
              typeof x.label === "string" &&
              typeof x.done === "boolean",
          )
          .slice(0, 100)
      : [];
  } catch {
    return [];
  }
}
export function learningProgress(steps: Step[]) {
  return { done: steps.filter((s) => s.done).length, total: steps.length };
}
export function PersonalLearning({ user }: { user: User }) {
  const [rows, setRows] = useState<StoredRecord[]>([]),
    [selected, setSelected] = useState(""),
    [title, setTitle] = useState(""),
    [resource, setResource] = useState(""),
    [nextStep, setNextStep] = useState(""),
    [notes, setNotes] = useState(""),
    [editing, setEditing] = useState(""),
    [newStep, setNewStep] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true);
  const repo = db ? createRecordsRepository(db, user.uid) : null;
  const reload = useCallback(async () => {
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
      setError("");
    } catch {
      setError("Could not load learning plans.");
    } finally {
      setLoading(false);
    }
  }, [user.uid]);
  useEffect(() => {
    void reload();
  }, [reload]);
  const active = rows.find((r) => r.id === selected) || rows[0];
  const steps = readSteps(active?.values.steps);
  const progress = learningProgress(steps);
  function clear() {
    setEditing("");
    setTitle("");
    setResource("");
    setNextStep("");
    setNotes("");
  }
  async function save(e: FormEvent) {
    e.preventDefault();
    if (!repo || busy || !title.trim()) return;
    setBusy(true);
    try {
      const values = {
        title: title.trim(),
        extra: resource.trim(),
        nextStep: nextStep.trim(),
        notes: notes.trim(),
        stage: "learning",
      };
      if (editing) {
        const original = rows.find((r) => r.id === editing);
        await repo.update(editing, { ...original?.values, ...values });
      } else
        await repo.create({
          moduleId,
          workspaceId: "personal",
          values: { ...values, steps: "[]" },
        });
      clear();
      await reload();
    } catch {
      setError("Could not save. Your changes are still in the form.");
    } finally {
      setBusy(false);
    }
  }
  async function update(
    activeRecord: StoredRecord,
    changes: Record<string, string>,
  ) {
    if (!repo || busy) return;
    setBusy(true);
    try {
      await repo.update(activeRecord.id, {
        ...activeRecord.values,
        ...changes,
      });
      await reload();
    } catch {
      setError("Could not save this change. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    if (
      !repo ||
      !active ||
      busy ||
      !window.confirm("Delete this learning plan?")
    )
      return;
    setBusy(true);
    try {
      await repo.remove(active.id);
      setSelected("");
      await reload();
    } catch {
      setError("Could not delete this plan.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="learning-workspace">
      <header>
        <p className="eyebrow">Personal · private</p>
        <h1>Personal Learning</h1>
        <p>
          Keep a small, useful path from something you want to learn to
          something you can actually do.
        </p>
      </header>
      {error && <p role="alert">{error}</p>}
      <ThemedCenterpiece
        kind="ladder"
        feature="Learning Ladder"
        hint="Each learning path is a rung. Pick one to see its small steps."
        items={rows.map((r) => {
          const p = learningProgress(readSteps(r.values.steps));
          return {
            id: r.id,
            title: r.values.title,
            meta: `${p.done} steps completed · ${p.total} milestones · ${r.values.extra || r.values.stage}`,
            stage: r.values.stage,
            body: r.values.notes || undefined,
          };
        })}
        activeId={active?.id}
        onSelect={setSelected}
        emptyText="Start with one subject you want to explore."
      />
      <section className="learning-center" aria-label="Learning path">
          {active ? (
            <>
              <p className="eyebrow">In focus</p>
              <h2>{active.values.title}</h2>
              {active.values.extra && <p>Resource: {active.values.extra}</p>}
              <p>
                {progress.done} of {progress.total} milestones completed
              </p>
              <progress max={Math.max(progress.total, 1)} value={progress.done}>
                {progress.done} of {progress.total}
              </progress>
              <h3>Small steps</h3>
              <ul>
                {steps.map((step, index) => (
                  <li key={index}>
                    <label>
                      <input
                        type="checkbox"
                        checked={step.done}
                        disabled={busy}
                        onChange={() =>
                          void update(active, {
                            steps: JSON.stringify(
                              steps.map((s, i) =>
                                i === index ? { ...s, done: !s.done } : s,
                              ),
                            ),
                          })
                        }
                      />
                      {step.label}
                    </label>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        void update(active, {
                          steps: JSON.stringify(
                            steps.filter((_, i) => i !== index),
                          ),
                        })
                      }
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
              <More
                title="Add a small step"
                hint={`${steps.length} steps on this path`}
              >
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newStep.trim() || steps.length >= 100) return;
                    void update(active, {
                      steps: JSON.stringify([
                        ...steps,
                        { label: newStep.trim(), done: false },
                      ]),
                    });
                    setNewStep("");
                  }}
                >
                  <label>
                    Add a milestone
                    <input
                      value={newStep}
                      maxLength={180}
                      onChange={(e) => setNewStep(e.target.value)}
                      placeholder="e.g. Practice one example"
                    />
                  </label>
                  <button
                    disabled={busy || !newStep.trim() || steps.length >= 100}
                  >
                    Add step
                  </button>
                </form>
              </More>
              <h3>Next action</h3>
              <p>
                {active.values.nextStep || "Choose one manageable next action."}
              </p>
              <h3>What I learned</h3>
              <p className="learning-notes">
                {active.values.notes || "No notes yet."}
              </p>
              <div className="learning-actions">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setEditing(active.id);
                    setTitle(active.values.title);
                    setResource(active.values.extra || "");
                    setNextStep(active.values.nextStep || "");
                    setNotes(active.values.notes || "");
                  }}
                >
                  Edit plan and notes
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    void update(active, {
                      stage:
                        active.values.stage === "applied"
                          ? "learning"
                          : "applied",
                    })
                  }
                >
                  {active.values.stage === "applied"
                    ? "Continue learning"
                    : "Mark applied in real life"}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void remove()}
                >
                  Delete plan
                </button>
              </div>
            </>
          ) : (
            <p>Choose a learning path or create one below.</p>
          )}
      </section>
      <More
        title={editing ? "Edit learning path" : "Start a learning path"}
        hint={editing ? title : "What do you want to learn?"}
        open={editing !== ""}
      >
        <form className="learning-editor" onSubmit={(e) => void save(e)}>
          <label>
            What do you want to learn?
            <input
              required
              maxLength={160}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
          <label>
            Book, course, or other resource (optional)
            <input
              maxLength={500}
              value={resource}
              onChange={(e) => setResource(e.target.value)}
            />
          </label>
          <label>
            Next manageable action
            <input
              maxLength={300}
              value={nextStep}
              onChange={(e) => setNextStep(e.target.value)}
            />
          </label>
          <label>
            Notes and takeaways
            <textarea
              rows={4}
              maxLength={3000}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </label>
          <button type="submit" disabled={busy || !repo || !title.trim()}>
            {busy
              ? "Saving..."
              : editing
                ? "Save changes"
                : "Create learning path"}
          </button>
          {editing && (
            <button type="button" onClick={clear}>
              Cancel edit
            </button>
          )}
        </form>
      </More>
      {loading && <p role="status">Loading...</p>}
      <p className="warning">
        Private pre-release learning notes. No external course account or
        subscription is connected.
      </p>
    </section>
  );
}
