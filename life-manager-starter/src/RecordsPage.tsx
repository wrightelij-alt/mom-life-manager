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
import { More } from "./calm";
import { ThemedCenterpiece } from "./themed-centerpiece";
import "./records-page.css";

const workspaces: WorkspaceId[] = ["personal", "family", "dpc", "hospital"];

export function RecordsPage({ user, module }: { user: User; module: Module }) {
  const [workspace, setWorkspace] = useState<WorkspaceId>("personal");
  const [items, setItems] = useState<StoredRecord[]>([]);
  const [draft, setDraft] = useState<RecordValues>({});
  const [editing, setEditing] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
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
    setSelected(null);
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
      else
        await repo.create({
          moduleId: module.id,
          workspaceId: workspace,
          values: draft,
        });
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
  const activeItem = visible.find((item) => item.id === selected) ?? visible[0];
  return (
    <section>
      <header>
        <p className="eyebrow">Private workspace</p>
        <h1>{module.name}</h1>
        <p>{module.description}</p>
      </header>
      {error && <p role="alert">{error}</p>}
      <section
        className="records-center"
        aria-label={`${module.name} overview`}
      >
        <div className="records-toolbar">
          <label>
            Workspace
            <select
              value={workspace}
              onChange={(e) => {
                setWorkspace(e.target.value as WorkspaceId);
                setDraft({});
                setEditing(null);
                setSelected(null);
              }}
            >
              {workspaces.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
          </label>
          <p className="records-toolbar__hint">
            Only your own records appear here.
          </p>
        </div>
        {loading ? (
          <p role="status">Loading records...</p>
        ) : (
          <>
            <ThemedCenterpiece
              kind="ledger"
              feature={module.name}
              hint={`${visible.length} saved ${workspace} ${visible.length === 1 ? "record" : "records"} · pick a row to highlight it`}
              collectionClassName="records-ledger"
              activeId={activeItem?.id}
              onSelect={setSelected}
              emptyText="No records in this workspace."
              items={visible.map((item) => ({
                id: item.id,
                title: String(item.values.title ?? "Untitled"),
                meta:
                  [item.values.stage, item.values.extra, item.values.date]
                    .filter(
                      (value): value is string =>
                        typeof value === "string" && value.trim() !== "",
                    )
                    .join(" · ") || undefined,
                stage:
                  typeof item.values.stage === "string"
                    ? item.values.stage
                    : undefined,
                body:
                  typeof item.values.notes === "string"
                    ? item.values.notes
                    : undefined,
              }))}
            />
            {visible.length > 0 && (
              <div className="records">
                {visible.map((item) => (
                  <article
                    key={item.id}
                    className={activeItem?.id === item.id ? "is-active" : ""}
                  >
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
                        setSelected(item.id);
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
                ))}
              </div>
            )}
          </>
        )}
      </section>
      <More
        title={editing ? "Edit record" : "Add a record"}
        hint={
          editing
            ? draft.title || "Update this record"
            : `New ${module.name.toLowerCase()} record`
        }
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
