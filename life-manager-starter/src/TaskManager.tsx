import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { User } from "firebase/auth";
import { db } from "./firebase";
import {
  createRecordsRepository,
  type StoredRecord,
  type RecordValues,
} from "./recordsRepository";
import { nextOccurrence, type RepeatRule } from "./recurrence";
import { completeTaskTransaction } from "./completeTaskTransaction";
import {
  parseSubtasks,
  serializeSubtasks,
  type TaskSubtask,
} from "./taskSubtasks";
import { cleanTask } from "./taskValidation";
import { More } from "./calm";

const repeatRules: RepeatRule[] = [
  "none",
  "daily",
  "weekly",
  "monthly",
  "yearly",
];
const priorities = ["low", "normal", "high"] as const;
type TaskPriority = (typeof priorities)[number];

function validDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  try {
    nextOccurrence(value, "daily");
    return true;
  } catch {
    return false;
  }
}

export function TaskManager({ user }: { user: User }) {
  const [items, setItems] = useState<StoredRecord[]>([]);
  const [draft, setDraft] = useState<RecordValues>({
    title: "",
    details: "",
    dueDate: "",
    priority: "normal",
    recurrence: "none",
    completed: "false",
  });
  const [subtasks, setSubtasks] = useState<TaskSubtask[]>([]);
  const [subtaskTitle, setSubtaskTitle] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>([]);
  const [bulkPriority, setBulkPriority] = useState<TaskPriority>("normal");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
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
      const tasks = rows.filter(
        (row) =>
          row.moduleId === "tasks" &&
          row.workspaceId === "personal" &&
          row.values &&
          typeof row.values.title === "string",
      );
      tasks.forEach((task) => parseSubtasks(task.values.subtasks));
      setItems(tasks);
      setSelectedTaskIds((current) =>
        current.filter((id) => tasks.some((task) => task.id === id)),
      );
    } catch {
      setError(
        "Tasks could not be loaded. Check saved task data, connection and permissions.",
      );
    } finally {
      setLoading(false);
    }
  }, [user.uid]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const reset = () => {
    setEditing(null);
    setDraft({
      title: "",
      details: "",
      dueDate: "",
      priority: "normal",
      recurrence: "none",
      completed: "false",
    });
    setSubtasks([]);
    setSubtaskTitle("");
  };

  const prepared = cleanTask({
    ...draft,
    subtasks: serializeSubtasks(subtasks),
  });
  const invalid =
    !prepared.title ||
    (!!prepared.dueDate && !validDate(prepared.dueDate)) ||
    (prepared.recurrence !== "none" && !prepared.dueDate);
  const next =
    prepared.dueDate && validDate(prepared.dueDate)
      ? nextOccurrence(prepared.dueDate, prepared.recurrence as RepeatRule)
      : null;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!repo || busy || invalid) return;
    setBusy(true);
    setError("");
    try {
      const values = { ...prepared, subtasks: serializeSubtasks(subtasks) };
      if (editing) await repo.update(editing, values);
      else
        await repo.create({
          moduleId: "tasks",
          workspaceId: "personal",
          values,
        });
      reset();
      await reload();
    } catch {
      setError("Save failed. Your form is preserved for retry.");
    } finally {
      setBusy(false);
    }
  }

  async function setComplete(item: StoredRecord, done: boolean) {
    if (!repo || !db || busy) return;
    setBusy(true);
    setError("");
    try {
      if (done) {
        const updated = await completeTaskTransaction(
          db,
          user.uid,
          item.id,
          item.values.dueDate || "",
        );
        await reload();
        if (!updated)
          setError(
            "This task changed elsewhere. The latest version was loaded.",
          );
        return;
      }
      await repo.update(item.id, { ...item.values, completed: "false" });
      await reload();
    } catch {
      setError("Could not update task. Please retry.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(item: StoredRecord) {
    if (!repo || busy || !window.confirm(`Delete task "${item.values.title}"?`))
      return;
    setBusy(true);
    setError("");
    try {
      await repo.remove(item.id);
      await reload();
    } catch {
      setError("Delete failed. Please retry.");
    } finally {
      setBusy(false);
    }
  }

  async function applyBulkPriority() {
    if (!repo || busy || selectedTaskIds.length === 0) return;
    const selected = items.filter((item) => selectedTaskIds.includes(item.id));
    if (selected.length !== selectedTaskIds.length) {
      await reload();
      setError(
        "Some selected tasks are no longer available. Reload the task list and try again.",
      );
      return;
    }

    setBusy(true);
    setError("");
    try {
      await Promise.all(
        selected.map((item) =>
          repo.update(item.id, { ...item.values, priority: bulkPriority }),
        ),
      );
      setSelectedTaskIds([]);
      await reload();
    } catch {
      await reload();
      setError(
        "Some selected tasks may have updated. The latest list was loaded; review it before retrying.",
      );
    } finally {
      setBusy(false);
    }
  }

  function edit(item: StoredRecord) {
    try {
      const savedSubtasks = parseSubtasks(item.values.subtasks);
      setEditing(item.id);
      setDraft({ ...item.values });
      setSubtasks(savedSubtasks);
      setSubtaskTitle("");
      setError("");
    } catch {
      setError(
        "This task has invalid saved subtasks and cannot be edited safely.",
      );
    }
  }

  function addSubtask() {
    const title = subtaskTitle.trim();
    if (!title || title.length > 160) {
      setError(
        title
          ? "Subtask titles must be 160 characters or fewer."
          : "Enter a subtask title first.",
      );
      return;
    }
    setSubtasks((current) => [...current, { title, completed: false }]);
    setSubtaskTitle("");
    setError("");
  }

  function toggleSelected(id: string, checked: boolean) {
    setSelectedTaskIds((current) =>
      checked
        ? [...new Set([...current, id])]
        : current.filter((selectedId) => selectedId !== id),
    );
  }

  function toggleAllSelected(checked: boolean) {
    setSelectedTaskIds(checked ? items.map((item) => item.id) : []);
  }

  return (
    <section>
      <h1>Tasks</h1>
      {error && <p role="alert">{error}</p>}
      <More
        title={editing ? "Edit task" : "Add a task"}
        hint={
          editing
            ? draft.title || "Update this task"
            : "Due date, priority, repeat and small steps"
        }
        open={editing !== null}
      >
      <form className="panel" onSubmit={(event) => void submit(event)}>
        <label>
          Task title
          <input
            required
            maxLength={160}
            value={draft.title || ""}
            onChange={(event) =>
              setDraft((value) => ({ ...value, title: event.target.value }))
            }
          />
        </label>
        <label>
          Notes
          <input
            value={draft.details || ""}
            onChange={(event) =>
              setDraft((value) => ({ ...value, details: event.target.value }))
            }
          />
        </label>
        <label>
          Due date
          <input
            type="date"
            value={draft.dueDate || ""}
            onChange={(event) =>
              setDraft((value) => ({ ...value, dueDate: event.target.value }))
            }
          />
        </label>
        <label>
          Priority
          <select
            value={draft.priority || "normal"}
            onChange={(event) =>
              setDraft((value) => ({ ...value, priority: event.target.value }))
            }
          >
            {priorities.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
        </label>
        <label>
          Repeat preview
          <select
            value={draft.recurrence || "none"}
            onChange={(event) =>
              setDraft((value) => ({
                ...value,
                recurrence: event.target.value,
              }))
            }
          >
            {repeatRules.map((rule) => (
              <option key={rule} value={rule}>
                {rule}
              </option>
            ))}
          </select>
        </label>
        {next && (
          <p role="status">
            Next due date after completion: {next}. No reminders are sent.
          </p>
        )}
        {prepared.recurrence !== "none" && !prepared.dueDate && (
          <p role="alert">Choose a due date to preview recurrence.</p>
        )}

        <fieldset>
          <legend>Subtasks</legend>
          <label>
            Add a subtask
            <input
              maxLength={160}
              value={subtaskTitle}
              onChange={(event) => setSubtaskTitle(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  addSubtask();
                }
              }}
            />
          </label>
          <button
            type="button"
            disabled={busy || !subtaskTitle.trim()}
            onClick={addSubtask}
          >
            Add subtask
          </button>
          {subtasks.length > 0 && (
            <ul>
              {subtasks.map((subtask, index) => (
                <li key={`${index}-${subtask.title}`}>
                  <label>
                    <input
                      type="checkbox"
                      checked={subtask.completed}
                      onChange={(event) =>
                        setSubtasks((current) =>
                          current.map((value, position) =>
                            position === index
                              ? { ...value, completed: event.target.checked }
                              : value,
                          ),
                        )
                      }
                    />
                    {subtask.title}
                  </label>
                  <button
                    type="button"
                    disabled={busy}
                    aria-label={`Remove subtask ${subtask.title}`}
                    onClick={() =>
                      setSubtasks((current) =>
                        current.filter((_, position) => position !== index),
                      )
                    }
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </fieldset>
        <button className="primary" type="submit" disabled={busy || invalid}>
          {busy ? "Saving..." : editing ? "Save task" : "Add task"}
        </button>
        {editing && (
          <button type="button" disabled={busy} onClick={reset}>
            Cancel edit
          </button>
        )}
      </form>
      </More>

      <h3>Personal tasks</h3>
      {!loading && items.length > 0 && (
        <More title="Bulk edit priorities" hint="Pick tasks, then update them together">
        <div className="panel">
          <label>
            <input
              type="checkbox"
              checked={
                items.length > 0 && selectedTaskIds.length === items.length
              }
              disabled={busy}
              onChange={(event) => toggleAllSelected(event.target.checked)}
            />
            Select all tasks for bulk edit
          </label>
          {selectedTaskIds.length > 0 && (
            <div>
              <label>
                Set selected task priority
                <select
                  value={bulkPriority}
                  disabled={busy}
                  onChange={(event) =>
                    setBulkPriority(event.target.value as TaskPriority)
                  }
                >
                  {priorities.map((priority) => (
                    <option key={priority} value={priority}>
                      {priority}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                disabled={busy}
                onClick={() => void applyBulkPriority()}
              >
                {busy
                  ? "Updating..."
                  : `Update ${selectedTaskIds.length} selected`}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => setSelectedTaskIds([])}
              >
                Clear selection
              </button>
            </div>
          )}
        </div>
        </More>
      )}
      {loading ? (
        <p role="status">Loading tasks...</p>
      ) : items.length === 0 ? (
        <p>No tasks recorded yet.</p>
      ) : (
        <div className="records">
          {items.map((item) => {
            const itemSubtasks = parseSubtasks(item.values.subtasks);
            return (
              <article key={item.id}>
                <label>
                  <input
                    type="checkbox"
                    aria-label={`Select ${item.values.title} for bulk edit`}
                    checked={selectedTaskIds.includes(item.id)}
                    disabled={busy}
                    onChange={(event) =>
                      toggleSelected(item.id, event.target.checked)
                    }
                  />
                  Select for bulk edit
                </label>
                <strong>{item.values.title}</strong>
                <p>
                  Due: {item.values.dueDate || "Not set"} · Priority:{" "}
                  {item.values.priority || "normal"}
                </p>
                <p>{item.values.details}</p>
                {itemSubtasks.length > 0 && (
                  <ul aria-label={`Subtasks for ${item.values.title}`}>
                    {itemSubtasks.map((subtask, index) => (
                      <li key={`${index}-${subtask.title}`}>
                        {subtask.completed ? "Done: " : "To do: "}
                        {subtask.title}
                      </li>
                    ))}
                  </ul>
                )}
                <label>
                  <input
                    type="checkbox"
                    checked={item.values.completed === "true"}
                    disabled={busy}
                    onChange={(event) =>
                      void setComplete(item, event.target.checked)
                    }
                  />
                  Complete
                </label>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => edit(item)}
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
              </article>
            );
          })}
        </div>
      )}
      <p className="warning">
        Pre-release test workflow. Personal tasks only; do not enter sensitive
        information. Recurring tasks advance when completed; reminders are not
        active.
      </p>
    </section>
  );
}
