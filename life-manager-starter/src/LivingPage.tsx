import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import type { User } from "firebase/auth";
import { db } from "./firebase";
import {
  createRecordsRepository,
  type StoredRecord,
} from "./recordsRepository";
import { livingById, type LivingSpec } from "./LivingSectionCatalog";
import { LivingInsights } from "./LivingInsights";
import { More } from "./calm";
import "./living-pages.css";
const validDate = (s: string) =>
  !s ||
  (/^\d{4}-\d{2}-\d{2}$/.test(s) &&
    !Number.isNaN(new Date(s + "T12:00:00").valueOf()));
function Focus({
  spec,
  items,
  active,
  onSelect,
  onStage,
  onEdit,
  busy,
}: {
  spec: LivingSpec;
  items: StoredRecord[];
  active?: StoredRecord;
  onSelect: (id: string) => void;
  onStage: (r: StoredRecord, s: string) => void;
  onEdit: (r: StoredRecord) => void;
  busy: boolean;
}) {
  const completed = items.filter(
    (r) => r.values.stage === spec.stages[spec.stages.length - 1],
  ).length;
  const stage = (r: StoredRecord) =>
    spec.stages.includes(r.values.stage) ? r.values.stage : spec.stages[0];
  const node = (r: StoredRecord, i: number) => (
    <button
      type="button"
      key={r.id}
      className="living-node"
      aria-pressed={active?.id === r.id}
      onClick={() => onSelect(r.id)}
    >
      <span className="living-node-mark" aria-hidden="true">
        {spec.shape === "garden"
          ? "✿"
          : spec.shape === "wheel"
            ? "◌"
            : spec.shape === "journal"
              ? "❧"
              : spec.shape === "basket"
                ? "✓"
                : i + 1}
      </span>
      <strong>{r.values.title}</strong>
      <small>{r.values.date || r.values.extra || stage(r)}</small>
    </button>
  );
  return (
    <section
      className={"living-focus living-" + spec.shape + " living-" + spec.id}
      aria-label={spec.feature}
    >
      <header>
        <p className="living-eyebrow">{spec.group}</p>
        <h2>{spec.feature}</h2>
        <p>{spec.hint}</p>
      </header>
      <div className="living-overview">
        <div>
          <strong>{items.length}</strong>
          <span>saved entries</span>
        </div>
        <div>
          <strong>{completed}</strong>
          <span>{spec.stages[spec.stages.length - 1]}</span>
        </div>
      </div>
      <LivingInsights
        spec={spec}
        items={items}
        onSelect={onSelect}
        onStage={onStage}
        busy={busy}
      />
      {spec.shape === "ledger" ? (
        <div className="living-ledger">
          <div className="living-ledger-head">
            <span>Entry</span>
            <span>{spec.measure}</span>
            <span>Stage</span>
          </div>
          {items.map((r) => (
            <button
              type="button"
              key={r.id}
              aria-pressed={active?.id === r.id}
              onClick={() => onSelect(r.id)}
            >
              <span>{r.values.title}</span>
              <span>{r.values.extra}</span>
              <span>{stage(r)}</span>
            </button>
          ))}
        </div>
      ) : spec.shape === "calendar" ? (
        <div className="living-calendar">
          <div className="living-calendar-head">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>
          <div className="living-calendar-list">
            {items.map((r) => (
              <div key={r.id}>
                <time>{r.values.date || "Unscheduled"}</time>
                {node(r, 0)}
              </div>
            ))}
          </div>
        </div>
      ) : spec.shape === "journal" ? (
        <div className="living-journal">
          <nav aria-label="Journal pages">{items.map(node)}</nav>
          <article>
            <p className="living-eyebrow">Current reflection</p>
            <h3>{active?.values.title || "A fresh page"}</h3>
            <p>
              {active?.values.notes ||
                "Choose an entry or write your first reflection."}
            </p>
          </article>
        </div>
      ) : (
        <div className={"living-nodes living-nodes-" + spec.shape}>
          {items.map(node)}
        </div>
      )}
      {!items.length && (
        <p className="living-empty">
          This space is ready for your first {spec.field.toLowerCase()}.
        </p>
      )}
      {active && (
        <article className="living-detail" aria-live="polite">
          <p className="living-eyebrow">Selected {spec.field.toLowerCase()}</p>
          <h3>{active.values.title}</h3>
          {active.values.date && <p>{active.values.date}</p>}
          {active.values.extra && (
            <p>
              <strong>{spec.measure}:</strong> {active.values.extra}
            </p>
          )}
          {active.values.notes && (
            <p className="living-note">{active.values.notes}</p>
          )}
          <div
            className="living-stage-actions"
            role="group"
            aria-label="Update progress"
          >
            {spec.stages.map((s) => (
              <button
                type="button"
                key={s}
                disabled={busy || stage(active) === s}
                onClick={() => onStage(active, s)}
              >
                {stage(active) === s ? "✓ " : ""}
                {s}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="living-edit"
            disabled={busy}
            onClick={() => onEdit(active)}
          >
            Open and edit →
          </button>
        </article>
      )}
    </section>
  );
}
export function LivingPage({ user, id }: { user: User; id: string }) {
  const spec = livingById[id];
  const [items, setItems] = useState<StoredRecord[]>([]),
    [selected, setSelected] = useState<string | null>(null),
    [title, setTitle] = useState(""),
    [extra, setExtra] = useState(""),
    [notes, setNotes] = useState(""),
    [date, setDate] = useState(""),
    [stage, setStage] = useState(""),
    [editing, setEditing] = useState<string | null>(null),
    [loading, setLoading] = useState(true),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const editor = useRef<HTMLInputElement>(null);
  const repo = db ? createRecordsRepository(db, user.uid) : null;
  const load = useCallback(async () => {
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
          (r) =>
            r.moduleId === id &&
            r.workspaceId === "personal" &&
            typeof r.values?.title === "string",
        ),
      );
    } catch {
      setError("Could not load saved entries.");
    } finally {
      setLoading(false);
    }
  }, [user.uid, id]);
  useEffect(() => {
    void load();
  }, [load]);
  useEffect(() => {
    if (!editing) return;
    const frame = requestAnimationFrame(() => {
      editor.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      editor.current?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [editing]);
  if (!spec) return <p role="alert">Page unavailable.</p>;
  const ordered = [...items].sort((a, b) =>
    (a.values.date || "9999").localeCompare(b.values.date || "9999"),
  );
  const active = ordered.find((r) => r.id === selected) ?? ordered[0];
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
    setTitle(r.values.title);
    setExtra(r.values.extra || "");
    setNotes(r.values.notes || "");
    setDate(r.values.date || "");
    setStage(
      spec.stages.includes(r.values.stage) ? r.values.stage : spec.stages[0],
    );
  };
  async function save(e: FormEvent) {
    e.preventDefault();
    if (
      !repo ||
      busy ||
      !title.trim() ||
      title.trim().length > 160 ||
      extra.length > 500 ||
      notes.length > 3000 ||
      !validDate(date) ||
      !spec.stages.includes(stage || spec.stages[0])
    )
      return;
    setBusy(true);
    setError("");
    try {
      const values = {
        title: title.trim(),
        extra: extra.trim(),
        notes: notes.trim(),
        date,
        stage: stage || spec.stages[0],
      };
      if (editing)
        await repo.update(editing, {
          ...items.find((r) => r.id === editing)?.values,
          ...values,
        });
      else await repo.create({ moduleId: id, workspaceId: "personal", values });
      clear();
      await load();
    } catch {
      setError("Save failed. Your form is preserved.");
    } finally {
      setBusy(false);
    }
  }
  async function advance(r: StoredRecord, next: string) {
    if (!repo || busy || !spec.stages.includes(next)) return;
    setBusy(true);
    setError("");
    try {
      await repo.update(r.id, { ...r.values, stage: next });
      await load();
    } catch {
      setError("Could not update progress.");
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    if (!repo || busy || !active || !window.confirm("Delete this entry?"))
      return;
    setBusy(true);
    setError("");
    try {
      await repo.remove(active.id);
      if (editing === active.id) clear();
      setSelected(null);
      await load();
    } catch {
      setError("Delete failed.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section aria-labelledby="living-heading">
      <h1 id="living-heading">{spec.title}</h1>
      <p>
        Personal planning preview. No automatic purchases, medical
        interpretation, or external account actions.
      </p>
      {error && (
        <div role="alert" className="panel">
          <p>{error}</p>
          <button
            type="button"
            disabled={busy || loading}
            onClick={() => void load()}
          >
            Retry
          </button>
        </div>
      )}
      <Focus
        spec={spec}
        items={ordered}
        active={active}
        onSelect={setSelected}
        onStage={(r, s) => void advance(r, s)}
        onEdit={edit}
        busy={busy || loading}
      />
      <More
        title={
          editing
            ? `Edit ${spec.field.toLowerCase()}`
            : `Add ${spec.field.toLowerCase()}`
        }
        hint={`${items.length} saved · ${spec.hint}`}
        open={editing !== null}
      >
      <form className="panel living-editor" onSubmit={(e) => void save(e)}>
        <label>
          {spec.field}
          <input
            ref={editor}
            required
            maxLength={160}
            disabled={busy}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>
        <label>
          {spec.measure}
          <input
            maxLength={500}
            disabled={busy}
            value={extra}
            onChange={(e) => setExtra(e.target.value)}
          />
        </label>
        <label>
          Notes
          <textarea
            rows={4}
            maxLength={3000}
            disabled={busy}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </label>
        <label>
          Optional date
          <input
            type="date"
            disabled={busy}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
        <label>
          Stage
          <select
            disabled={busy}
            value={stage || spec.stages[0]}
            onChange={(e) => setStage(e.target.value)}
          >
            {spec.stages.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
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
        {active && editing === active.id && (
          <button type="button" disabled={busy} onClick={() => void remove()}>
            Delete selected entry
          </button>
        )}
      </form>
      </More>
      {loading && <p role="status">Loading entries...</p>}
    </section>
  );
}
