import { useState, type FormEvent } from "react";
import type { User } from "firebase/auth";
import type { StoredRecord } from "./recordsRepository";
import { createRecordsRepository } from "./recordsRepository";
import { db } from "./firebase";
import { parseSubtasks, serializeSubtasks } from "./taskSubtasks";
import { completionTransition } from "./taskCompletion";
import { completeTaskTransaction } from "./completeTaskTransaction";
import "./focus-companion.css";
export function focusCandidates(rows: StoredRecord[]) {
  return rows.filter(
    (r) =>
      r.workspaceId === "personal" &&
      r.moduleId === "tasks" &&
      r.values.completed !== "true",
  );
}
export function parkedThoughts(rows: StoredRecord[]) {
  return rows.filter(
    (r) =>
      r.workspaceId === "personal" &&
      r.moduleId === "notes" &&
      r.values.captureSource === "parking" &&
      r.values.captureState !== "filed",
  );
}
export function nextFocusStep(steps: ReturnType<typeof parseSubtasks>) {
  return steps.find((s) => !s.completed);
}
function savedFocus(uid: string) {
  try {
    return localStorage.getItem("mom-life-focus:" + uid) || "";
  } catch {
    return "";
  }
}
function rememberFocus(uid: string, id: string) {
  try {
    if (id) localStorage.setItem("mom-life-focus:" + uid, id);
    else localStorage.removeItem("mom-life-focus:" + uid);
  } catch {
    /* Optional local preference. */
  }
}
export function FocusCompanion({
  user,
  records,
  onChanged,
  onNavigate,
}: {
  user: User;
  records: StoredRecord[];
  onChanged: () => Promise<void>;
  onNavigate?: (id: string) => void;
}) {
  const [selected, setSelected] = useState(() => savedFocus(user.uid)),
    [step, setStep] = useState(""),
    [thought, setThought] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  const tasks = focusCandidates(records),
    current = tasks.find((r) => r.id === selected),
    parking = parkedThoughts(records);
  let steps: ReturnType<typeof parseSubtasks> = [];
  let invalidSteps = false;
  if (current)
    try {
      steps = parseSubtasks(current.values.subtasks);
    } catch {
      invalidSteps = true;
    }
  const nextStep = nextFocusStep(steps);
  const select = (id: string) => {
    setSelected(id);
    rememberFocus(user.uid, id);
    setStep("");
    setError("");
    setNotice("");
  };
  async function addStep(e: FormEvent) {
    e.preventDefault();
    if (!db || !current || busy || invalidSteps || !step.trim()) return;
    setBusy(true);
    setError("");
    try {
      const repo = createRecordsRepository(db, user.uid);
      const fresh = (await repo.list()).find(
        (r) =>
          r.id === current.id &&
          r.moduleId === "tasks" &&
          r.workspaceId === "personal",
      );
      if (!fresh) throw new Error("Missing task");
      const existing = parseSubtasks(fresh.values.subtasks);
      await repo.update(fresh.id, {
        ...fresh.values,
        subtasks: serializeSubtasks([
          ...existing,
          { title: step.trim().slice(0, 160), completed: false },
        ]),
      });
      setStep("");
      await onChanged();
      setNotice("Small step added to the existing task.");
    } catch {
      setError("Could not add the step. Your draft is preserved.");
    } finally {
      setBusy(false);
    }
  }
  async function toggleStep(index: number) {
    if (!db || !current || busy || invalidSteps) return;
    setBusy(true);
    setError("");
    try {
      const repo = createRecordsRepository(db, user.uid);
      const fresh = (await repo.list()).find(
        (r) =>
          r.id === current.id &&
          r.moduleId === "tasks" &&
          r.workspaceId === "personal",
      );
      if (!fresh) throw new Error("Missing task");
      const latest = parseSubtasks(fresh.values.subtasks);
      if (!latest[index]) throw new Error("Step changed");
      await repo.update(fresh.id, {
        ...fresh.values,
        subtasks: serializeSubtasks(
          latest.map((s, i) =>
            i === index ? { ...s, completed: !s.completed } : s,
          ),
        ),
      });
      await onChanged();
    } catch {
      setError("Could not update this step. Please retry.");
    } finally {
      setBusy(false);
    }
  }
  async function completeFocus() {
    if (!db || !current || busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const repo = createRecordsRepository(db, user.uid);
      const fresh = (await repo.list()).find(
        (r) =>
          r.id === current.id &&
          r.moduleId === "tasks" &&
          r.workspaceId === "personal",
      );
      if (!fresh || fresh.values.completed === "true")
        throw new Error("Task no longer available");
      const expected = fresh.values.dueDate || "";
      const next = completionTransition(fresh.values, expected);
      if (!next) {
        await onChanged();
        setError("This task changed elsewhere. The latest version was loaded.");
        return;
      }
      const updated = await completeTaskTransaction(
        db,
        user.uid,
        fresh.id,
        expected,
      );
      await onChanged();
      if (!updated) {
        setError("This task changed elsewhere. The latest version was loaded.");
        return;
      }
      if (next.completed === "true") {
        setSelected("");
        rememberFocus(user.uid, "");
        setNotice(
          "Task completed. It remains in Task Manager with its steps and linked notes.",
        );
      } else {
        setNotice(
          `Occurrence completed. The next one is due ${next.dueDate}. Your small steps are ready to use again.`,
        );
      }
    } catch {
      setError("Could not complete the task. Please retry in Task Manager.");
    } finally {
      setBusy(false);
    }
  }
  async function park(e: FormEvent) {
    e.preventDefault();
    if (!db || busy || !thought.trim()) return;
    setBusy(true);
    setError("");
    try {
      const text = thought.trim();
      await createRecordsRepository(db, user.uid).create({
        moduleId: "notes",
        workspaceId: "personal",
        values: {
          title: text.slice(0, 160),
          details: text,
          pinned: "false",
          captureSource: "parking",
          captureState: "inbox",
        },
      });
      setThought("");
      await onChanged();
      setNotice("Thought parked. Your focus task is still here.");
    } catch {
      setError("Could not park the thought. Your writing is preserved.");
    } finally {
      setBusy(false);
    }
  }
  async function file(r: StoredRecord) {
    if (!db || busy) return;
    setBusy(true);
    setError("");
    try {
      await createRecordsRepository(db, user.uid).update(r.id, {
        ...r.values,
        captureState: "filed",
      });
      await onChanged();
      setNotice("Thought filed in Notes.");
    } catch {
      setError("Could not file the thought.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="focus-companion" aria-label="One thing right now">
      <header>
        <p className="eyebrow">A little less to hold in your head</p>
        <h2>One thing right now</h2>
        <p>
          Choose one task. Everything else can wait here without disappearing.
        </p>
      </header>
      <label>
        Choose a focus task
        <select
          value={current?.id || ""}
          onChange={(e) => select(e.target.value)}
        >
          <option value="">No task selected</option>
          {tasks.map((r) => (
            <option key={r.id} value={r.id}>
              {r.values.title}
            </option>
          ))}
        </select>
      </label>
      {current ? (
        <div className="focus-companion-current">
          <h3>{current.values.title}</h3>
          {current.values.details && <p>{current.values.details}</p>}
          {invalidSteps ? (
            <p role="alert">Saved steps need review in Task Manager.</p>
          ) : (
            <>
              <p>
                {steps.filter((s) => s.completed).length} of {steps.length}{" "}
                small steps done
              </p>
              {nextStep ? (
                <p className="focus-next-step">
                  <strong>Pick up here:</strong> {nextStep.title}
                </p>
              ) : steps.length > 0 ? (
                <p className="focus-next-step">
                  All small steps checked off. You can review the full task
                  whenever you're ready.
                </p>
              ) : (
                <p className="focus-next-step">
                  Start by adding one small, doable step below.
                </p>
              )}
              {steps.length > 0 && (
                <ul>
                  {steps.map((s, i) => (
                    <li key={`${i}-${s.title}`}>
                      <label>
                        <input
                          type="checkbox"
                          checked={s.completed}
                          disabled={busy}
                          onChange={() => void toggleStep(i)}
                        />
                        {s.title}
                      </label>
                    </li>
                  ))}
                </ul>
              )}
              <form onSubmit={(e) => void addStep(e)}>
                <label>
                  What's one small next step?
                  <input
                    maxLength={160}
                    value={step}
                    onChange={(e) => setStep(e.target.value)}
                    placeholder="Start with something doable"
                  />
                </label>
                <button type="submit" disabled={!db || busy || !step.trim()}>
                  Add step
                </button>
              </form>
            </>
          )}
          <div className="focus-companion-actions">
            <button
              type="button"
              disabled={!db || busy}
              onClick={() => void completeFocus()}
            >
              Mark task complete
            </button>
            <button type="button" onClick={() => select("")}>
              Clear focus
            </button>
            <button
              type="button"
              disabled={!onNavigate}
              onClick={() => onNavigate?.("tasks")}
            >
              Open full task
            </button>
          </div>
        </div>
      ) : (
        <p>
          {selected
            ? "Your previous focus task is no longer unfinished. Choose another task when you are ready."
            : "Pick any unfinished task to give it a little breathing room."}
        </p>
      )}
      <details className="focus-companion-parking">
        <summary>
          Parking lot for distracting thoughts ({parking.length})
        </summary>
        <p>
          Capture the thought, then come back to your chosen task. No need to
          act on it now.
        </p>
        <form onSubmit={(e) => void park(e)}>
          <label>
            Park a thought
            <input
              maxLength={3000}
              value={thought}
              onChange={(e) => setThought(e.target.value)}
              placeholder="Remember this later..."
            />
          </label>
          <button type="submit" disabled={!db || busy || !thought.trim()}>
            Park thought
          </button>
        </form>
        {parking.length ? (
          <ul>
            {parking.slice(0, 5).map((r) => (
              <li key={r.id}>
                <span>{r.values.title}</span>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void file(r)}
                >
                  File in Notes
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p>The parking lot is clear.</p>
        )}
        {parking.length > 5 && (
          <p>
            {parking.length - 5} more parked thoughts can be reviewed in Capture
            and Sort Thoughts.
          </p>
        )}
      </details>
      {notice && <p role="status">{notice}</p>}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
