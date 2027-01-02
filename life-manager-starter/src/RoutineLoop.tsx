import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { User } from "firebase/auth";
import { db } from "./firebase";
import {
  createRecordsRepository,
  type StoredRecord,
} from "./recordsRepository";
import { More } from "./calm";
import { ThemedCenterpiece } from "./themed-centerpiece";
import "./routine-loop.css";
type Step = { label: string; done: boolean };
export function routineSteps(raw: string | undefined): Step[] {
  try {
    const parsed: unknown = JSON.parse(raw || "[]");
    return Array.isArray(parsed)
      ? parsed
          .filter(
            (s): s is Step =>
              s !== null &&
              typeof s === "object" &&
              typeof s.label === "string" &&
              typeof s.done === "boolean",
          )
          .slice(0, 60)
      : [];
  } catch {
    return [];
  }
}
export function resetRoutine(steps: Step[]): Step[] {
  return steps.map((s) => ({ ...s, done: false }));
}
export function RoutineLoop({ user }: { user: User }) {
  const [rows, setRows] = useState<StoredRecord[]>([]),
    [title, setTitle] = useState(""),
    [context, setContext] = useState(""),
    [stepDrafts, setStepDrafts] = useState<Record<string, string>>({}),
    [editing, setEditing] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [selected, setSelected] = useState("");
  const repo = db ? createRecordsRepository(db, user.uid) : null;
  const reload = useCallback(async () => {
    if (!db) {
      setError("Database unavailable.");
      return;
    }
    try {
      setRows(
        (await createRecordsRepository(db, user.uid).list()).filter(
          (r) =>
            r.moduleId === "planning-routines" && r.workspaceId === "personal",
        ),
      );
      setError("");
    } catch {
      setError("Could not load routines.");
    }
  }, [user.uid]);
  useEffect(() => {
    void reload();
  }, [reload]);
  async function save(e: FormEvent) {
    e.preventDefault();
    if (!repo || busy || !title.trim()) return;
    setBusy(true);
    try {
      if (editing) {
        const existing = rows.find((r) => r.id === editing);
        if (!existing) throw new Error("Missing routine");
        await repo.update(editing, {
          ...existing.values,
          title: title.trim(),
          extra: context.trim(),
        });
      } else
        await repo.create({
          moduleId: "planning-routines",
          workspaceId: "personal",
          values: {
            title: title.trim(),
            extra: context.trim(),
            stage: "ready",
            steps: "[]",
            cycles: "0",
          },
        });
      setTitle("");
      setContext("");
      setEditing("");
      await reload();
    } catch {
      setError("Could not save routine.");
    } finally {
      setBusy(false);
    }
  }
  async function update(
    r: StoredRecord,
    changes: Record<string, string>,
  ): Promise<boolean> {
    if (!repo || busy) return false;
    setBusy(true);
    try {
      await repo.update(r.id, { ...r.values, ...changes });
      await reload();
      return true;
    } catch {
      setError("Could not save routine changes.");
      return false;
    } finally {
      setBusy(false);
    }
  }
  async function remove(r: StoredRecord) {
    if (!repo || busy || !window.confirm(`Delete routine ${r.values.title}?`))
      return;
    setBusy(true);
    try {
      await repo.remove(r.id);
      await reload();
    } catch {
      setError("Could not delete routine.");
    } finally {
      setBusy(false);
    }
  }
  async function addStep(e: FormEvent, r: StoredRecord, steps: Step[]) {
    e.preventDefault();
    const value = (stepDrafts[r.id] || "").trim();
    if (!value || steps.length >= 60 || busy) return;
    const saved = await update(r, {
      steps: JSON.stringify([...steps, { label: value, done: false }]),
    });
    if (saved) setStepDrafts((current) => ({ ...current, [r.id]: "" }));
  }
  const activeRoutine = rows.find((r) => r.id === selected) ?? rows[0];
  return (
    <section className="routine-workspace">
      <header>
        <p className="eyebrow">Personal planning</p>
        <h1>Routine Loop</h1>
      </header>
      {error && <p role="alert">{error}</p>}
      <ThemedCenterpiece
        kind="loop"
        feature="Routine Loop"
        hint="Keep the same useful steps ready each time, without rebuilding your checklist."
        items={rows.map((r) => {
          const steps = routineSteps(r.values.steps);
          const done = steps.filter((s) => s.done).length;
          return {
            id: r.id,
            title: r.values.title,
            meta: `${done} of ${steps.length} steps · ${r.values.cycles || "0"} completed rounds`,
            stage: r.values.stage,
          };
        })}
        activeId={activeRoutine?.id}
        onSelect={setSelected}
        emptyText="No routines yet. Create your first loop below."
      />
      <More
        title={editing ? "Edit routine" : "Create a routine"}
        hint={editing ? title : "A name and when or where it fits"}
        open={editing !== ""}
      >
        <form className="routine-create" onSubmit={(e) => void save(e)}>
          <label>
            Routine name
            <input
              required
              maxLength={160}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
          <label>
            When or where
            <input
              maxLength={500}
              value={context}
              onChange={(e) => setContext(e.target.value)}
            />
          </label>
          <button disabled={busy || !repo || !title.trim()}>
            {editing ? "Save details" : "Create routine"}
          </button>
          <button
            type="button"
            onClick={() => {
              setEditing("");
              setTitle("");
              setContext("");
            }}
          >
            Clear form
          </button>
        </form>
      </More>
      <div className="routine-grid">
        {rows.map((r) => {
          const steps = routineSteps(r.values.steps),
            done = steps.filter((s) => s.done).length,
            finished = steps.length > 0 && done === steps.length;
          return (
            <article
              key={r.id}
              className={
                activeRoutine?.id === r.id
                  ? "routine-card routine-card--active"
                  : "routine-card"
              }
            >
              <h2>{r.values.title}</h2>
              <p>{r.values.extra}</p>
              <p>
                {done} of {steps.length} steps · {r.values.cycles || "0"}{" "}
                completed rounds
              </p>
              <progress value={done} max={Math.max(steps.length, 1)} />
              <ul>
                {steps.map((s, i) => (
                  <li key={i}>
                    <label>
                      <input
                        type="checkbox"
                        checked={s.done}
                        disabled={busy}
                        onChange={() =>
                          void update(r, {
                            steps: JSON.stringify(
                              steps.map((v, j) =>
                                i === j ? { ...v, done: !v.done } : v,
                              ),
                            ),
                          })
                        }
                      />
                      {s.label}
                    </label>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        void update(r, {
                          steps: JSON.stringify(
                            steps.filter((_, j) => i !== j),
                          ),
                        })
                      }
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
              <More title="Add a step" hint={`${steps.length} steps`}>
                <form onSubmit={(e) => void addStep(e, r, steps)}>
                  <label>
                    New step
                    <input
                      maxLength={160}
                      value={stepDrafts[r.id] || ""}
                      onChange={(e) =>
                        setStepDrafts((current) => ({
                          ...current,
                          [r.id]: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <button
                    disabled={
                      busy || !stepDrafts[r.id]?.trim() || steps.length >= 60
                    }
                  >
                    Add step
                  </button>
                </form>
              </More>
              <div className="routine-actions">
                <button
                  type="button"
                  disabled={busy || !finished}
                  onClick={() =>
                    void update(r, {
                      steps: JSON.stringify(resetRoutine(steps)),
                      cycles: String((Number(r.values.cycles) || 0) + 1),
                    })
                  }
                >
                  Finish round and reset
                </button>
                <button
                  type="button"
                  disabled={busy || !done}
                  onClick={() =>
                    void update(r, {
                      steps: JSON.stringify(resetRoutine(steps)),
                    })
                  }
                >
                  Clear checks
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setTitle(r.values.title);
                    setContext(r.values.extra || "");
                    setEditing(r.id);
                  }}
                >
                  Edit details
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void remove(r)}
                >
                  Delete
                </button>
              </div>
            </article>
          );
        })}
      </div>
      <p className="warning">
        Routines are private. Completing a round resets its checkboxes; it does
        not send reminders.
      </p>
    </section>
  );
}
