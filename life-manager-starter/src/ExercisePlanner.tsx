import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import type { User } from "firebase/auth";
import { db } from "./firebase";
import {
  createRecordsRepository,
  type StoredRecord,
} from "./recordsRepository";
import { exerciseKinds, validateExercise, type ExerciseKind } from "./exercise";
import { More } from "./calm";
import { ThemedCenterpiece } from "./themed-centerpiece";

function today(): string {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

type Filter = "all" | "upcoming" | "past";

export function ExercisePlanner({ user }: { user: User }) {
  const [day, setDay] = useState(today);
  const [kind, setKind] = useState<ExerciseKind>("walking");
  const [minutes, setMinutes] = useState("30");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<StoredRecord[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const repo = useMemo(
    () => (db ? createRecordsRepository(db, user.uid) : null),
    [user.uid],
  );

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    setLoadFailed(false);
    if (!repo) {
      setLoadFailed(true);
      setError("Database is not configured.");
      setLoading(false);
      return;
    }
    try {
      const rows = await repo.list();
      setItems(
        rows.filter(
          (row) =>
            row.moduleId === "exercise" &&
            row.workspaceId === "personal" &&
            row.values &&
            typeof row.values.title === "string",
        ),
      );
    } catch {
      setLoadFailed(true);
      setError(
        "Unable to load activities. Your existing records have not been deleted.",
      );
    } finally {
      setLoading(false);
    }
  }, [repo]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const validation = validateExercise(day, kind, Number(minutes));
  const ordered = useMemo(
    () =>
      [...items].sort((a, b) =>
        (a.values.dueDate || "").localeCompare(b.values.dueDate || ""),
      ),
    [items],
  );
  const visible = ordered.filter(
    (item) =>
      filter === "all" ||
      (filter === "upcoming"
        ? item.values.dueDate >= today()
        : item.values.dueDate < today()),
  );
  const totalMinutes = items.reduce(
    (sum, item) => sum + (Number(item.values.minutes) || 0),
    0,
  );
  const upcoming = items.filter(
    (item) => item.values.dueDate >= today(),
  ).length;
  const active = visible.find((item) => item.id === selected) ?? visible[0];

  function reset() {
    setEditing(null);
    setDay(today());
    setKind("walking");
    setMinutes("30");
    setNotes("");
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!repo || busy || validation) return;
    setBusy(true);
    setError("");
    setNotice("");
    const values = {
      title: kind,
      dueDate: day,
      minutes: String(Number(minutes)),
      details: notes.trim(),
    };
    try {
      if (editing) await repo.update(editing, values);
      else
        await repo.create({
          moduleId: "exercise",
          workspaceId: "personal",
          values,
        });
      reset();
      setNotice("Activity saved.");
      await reload();
    } catch {
      setError("Save failed. Your form entries are preserved. Please retry.");
    } finally {
      setBusy(false);
    }
  }

  function edit(item: StoredRecord) {
    setEditing(item.id);
    setDay(item.values.dueDate || today());
    setKind(
      exerciseKinds.includes(item.values.title as ExerciseKind)
        ? (item.values.title as ExerciseKind)
        : "walking",
    );
    setMinutes(item.values.minutes || "30");
    setNotes(item.values.details || "");
    setError("");
    setNotice("Editing activity.");
  }

  async function remove(item: StoredRecord) {
    if (
      !repo ||
      busy ||
      !window.confirm("Delete this activity? This cannot be undone.")
    )
      return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await repo.remove(item.id);
      if (editing === item.id) reset();
      setNotice("Activity deleted.");
      await reload();
    } catch {
      setError("Delete failed. The activity may still be saved; please retry.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="exercise-heading">
      <h2 id="exercise-heading">Exercise &amp; Movement</h2>
      <p>
        Plan personal movement activities, review your schedule, and keep simple
        activity notes.
      </p>
      {error && (
        <div role="alert">
          <p>{error}</p>
          {loadFailed && (
            <button type="button" onClick={() => void reload()}>
              Retry loading activities
            </button>
          )}
        </div>
      )}
      {notice && <p role="status">{notice}</p>}
      <ThemedCenterpiece
        kind="timeline"
        feature="Movement Arc"
        hint={`${upcoming} today or later · ${totalMinutes} minutes planned in all entries`}
        items={visible.map((item) => ({
          id: item.id,
          title: item.values.title,
          meta: `${item.values.dueDate} · ${item.values.minutes} minutes`,
          stage: item.values.dueDate >= today() ? "upcoming" : "past",
          date: item.values.dueDate,
          body: item.values.details || undefined,
        }))}
        activeId={active?.id}
        onSelect={setSelected}
        emptyText={
          items.length
            ? "No activities match this filter."
            : "No activities scheduled yet. Use the form above to schedule your first activity."
        }
      />
      <More
        title={editing ? "Edit activity" : "Schedule an activity"}
        hint={
          editing
            ? `${kind} · ${minutes} minutes`
            : "Date, activity, duration and notes"
        }
        open={editing !== null}
      >
        <form className="panel" onSubmit={(event) => void save(event)}>
          <label>
            Date
            <input
              type="date"
              required
              value={day}
              onChange={(event) => setDay(event.target.value)}
            />
          </label>
          <label>
            Activity
            <select
              value={kind}
              onChange={(event) => setKind(event.target.value as ExerciseKind)}
            >
              {exerciseKinds.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>
          <label>
            Duration (minutes)
            <input
              type="number"
              required
              min="1"
              max="1440"
              step="1"
              value={minutes}
              onChange={(event) => setMinutes(event.target.value)}
            />
          </label>
          <label>
            Notes (optional)
            <textarea
              maxLength={1000}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
            />
          </label>
          {validation && <p role="alert">{validation}</p>}
          <button
            type="submit"
            className="primary"
            disabled={busy || !!validation || !repo}
          >
            {busy
              ? "Saving..."
              : editing
                ? "Save changes"
                : "Schedule activity"}
          </button>
          {editing && (
            <button type="button" disabled={busy} onClick={reset}>
              Cancel edit
            </button>
          )}
        </form>
      </More>
      <div className="panel">
        <h3>Activity schedule</h3>
        <More
          title="Find or filter"
          hint={`Showing ${visible.length} of ${items.length} activities`}
        >
          <label>
            Show{" "}
            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value as Filter)}
            >
              <option value="all">All activities</option>
              <option value="upcoming">Today and upcoming</option>
              <option value="past">Past activities</option>
            </select>
          </label>
        </More>
        {loading ? (
          <p role="status">Loading activities...</p>
        ) : loadFailed ? (
          <p>Activities could not be loaded. Use Retry above.</p>
        ) : active ? (
          <article aria-live="polite">
            <p className="eyebrow">Selected activity</p>
            <strong>{active.values.title}</strong>
            <p>
              {active.values.dueDate} · {active.values.minutes} minutes
            </p>
            {active.values.details && <p>{active.values.details}</p>}
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setSelected(active.id);
                edit(active);
              }}
            >
              Edit
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void remove(active)}
            >
              Delete
            </button>
          </article>
        ) : null}
      </div>
      <p className="warning">
        Local pre-release testing only. No health advice or device tracking. Use
        dummy data.
      </p>
    </section>
  );
}
