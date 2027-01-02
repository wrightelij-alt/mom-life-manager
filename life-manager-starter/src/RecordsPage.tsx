import { useCallback, useEffect, useState, type FormEvent } from "react";
import { type User } from "firebase/auth";
import { db } from "./firebase";
import {
  createRecordsRepository,
  type RecordValues,
  type WorkspaceId,
  type StoredRecord,
} from "./recordsRepository";
import { type Module } from "./catalog";
import { Medallion, More } from "./calm";

const workspaces: WorkspaceId[] = ["personal", "family", "dpc", "hospital"];

export function RecordsPage({
  user,
  module,
}: {
  user: User;
  module: Module;
}) {
  const [workspace, setWorkspace] = useState<WorkspaceId>("personal");
  const [items, setItems] = useState<StoredRecord[]>([]);
  const [draft, setDraft] = useState<RecordValues>({});
  const [editing, setEditing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const repo = db ? createRecordsRepository(db, user.uid) : null;
  const reload = useCallback(async () => {
    if (!db) {
      setError("Database is not configured.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const result = await createRecordsRepository(db, user.uid).list();
      setItems(
        result.filter(
          (item) =>
            typeof item.id === "string" &&
            typeof item.moduleId === "string" &&
            workspaces.includes(item.workspaceId) &&
            !!item.values &&
            typeof item.values === "object",
        ),
      );
    } catch {
      setError(
        "Unable to load records. Check your connection and permissions.",
      );
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [user.uid]);
  useEffect(() => {
    setDraft({});
    setEditing(null);
    setItems([]);
    void reload();
  }, [module.id, reload]);
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!repo || !draft.title?.trim() || busy) return;
    setBusy(true);
    setError("");
    try {
      if (editing) await repo.update(editing, draft);
      else await repo.create({ moduleId: module.id, workspaceId: workspace, values: draft });
      setEditing(null);
      setDraft({});
      await reload();
    } catch {
      setError("Could not save. Your unsaved form is preserved; please retry.");
    } finally {
      setBusy(false);
    }
  }
  async function remove(id: string) {
    if (!repo || busy || !window.confirm("Delete this record?")) return;
    setBusy(true);
    setError("");
    try {
      await repo.remove(id);
      await reload();
    } catch {
      setError("Delete failed. The record may still exist. Please retry.");
    } finally {
      setBusy(false);
    }
  }
  const visible = items.filter(
    (item) => item.moduleId === module.id && item.workspaceId === workspace,
  );
  return (
    <section>
      <header>
        <p className="eyebrow">Private workspace</p>
        <h1>{module.name}</h1>
        <p>{module.description}</p>
      </header>
      {error && <p role="alert">{error}</p>}
      <section className="family-center" aria-label={`${module.name} overview`}>
        <Medallion
          feature={module.name}
          count={loading ? "…" : visible.length}
          label={`saved ${workspace} records`}
          hint="Only your own records appear here."
        >
          <label>
            Workspace
            <select
              value={workspace}
              onChange={(e) => {
                setWorkspace(e.target.value as WorkspaceId);
                setDraft({});
                setEditing(null);
              }}
            >
              {workspaces.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
          </label>
        </Medallion>
        {loading ? (
          <p role="status">Loading records...</p>
        ) : (
          <div className="records">
            {visible.length === 0 ? (
              <p>No records in this workspace.</p>
            ) : (
              visible.map((item) => (
                <article key={item.id}>
                  <strong>{item.values.title}</strong>
                  {Object.entries(item.values)
                    .filter(([key]) => key !== "title")
                    .map(([key, value]) => (
                      <p key={key}>
                        <b>{key}:</b> {value}
                      </p>
                    ))}
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setEditing(item.id);
                      setDraft({ ...item.values });
                    }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void remove(item.id)}
                  >
                    Delete
                  </button>
                </article>
              ))
            )}
          </div>
        )}
      </section>
      <More
        title={editing ? "Edit record" : "Add a record"}
        hint={editing ? draft.title || "Update this record" : `New ${module.name.toLowerCase()} record`}
        open={editing !== null}
      >
        <form className="panel" onSubmit={submit}>
          {module.fields.map((field) => (
            <label key={field}>
              {field}
              <input
                value={draft[field] ?? ""}
                required={field === "title"}
                onChange={(e) =>
                  setDraft((previous) => ({
                    ...previous,
                    [field]: e.target.value,
                  }))
                }
              />
            </label>
          ))}
          <button className="primary" disabled={busy} type="submit">
            {busy ? "Saving..." : editing ? "Save changes" : "Add record"}
          </button>
          {editing && (
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setDraft({});
              }}
            >
              Cancel
            </button>
          )}
        </form>
      </More>
      <p className="warning">
        Pre-release test workflow. Do not enter sensitive information.
      </p>
    </section>
  );
}
