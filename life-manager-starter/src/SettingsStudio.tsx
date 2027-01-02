import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { User } from "firebase/auth";
import { db } from "./firebase";
import {
  createRecordsRepository,
  type StoredRecord,
} from "./recordsRepository";
import { blueprintSections } from "./navigationBlueprint";
import { themes, type ThemeId } from "./theme";
import { RuleSimulator, ruleTriggers, ruleActions } from "./RuleSimulator";
import { More } from "./calm";
import { ExportRecordsButton } from "./ExportRecordsButton";
import { isSectionReleased } from "./release";
import "./settings-studio.css";
export type SettingsKind =
  | "rule-based-automations"
  | "settings"
  | "navigation-customization";
export const settingsFeatures: Record<SettingsKind, string> = {
  "rule-based-automations": "Rule Workshop",
  settings: "Theme Atelier",
  "navigation-customization": "Navigation Ribbon",
};
export type NavigationPrefs = { order: string[]; favorites: string[] };
const defaultIds = blueprintSections.map((s) => s.id);
export function normalizeNavigationPrefs(input: unknown): NavigationPrefs {
  const obj =
    input && typeof input === "object"
      ? (input as Partial<NavigationPrefs>)
      : {};
  const order = Array.isArray(obj.order)
    ? obj.order.filter(
        (x): x is string => typeof x === "string" && defaultIds.includes(x),
      )
    : [];
  const favorites = Array.isArray(obj.favorites)
    ? obj.favorites.filter(
        (x): x is string => typeof x === "string" && defaultIds.includes(x),
      )
    : [];
  return {
    order: [...new Set([...order, ...defaultIds])],
    favorites: [...new Set(favorites)],
  };
}
export function navigationStorageKey(uid: string) {
  return `mom-life-navigation:${uid}`;
}
export function readNavigationPrefs(uid?: string): NavigationPrefs {
  if (!uid) return normalizeNavigationPrefs(null);
  try {
    return normalizeNavigationPrefs(
      JSON.parse(localStorage.getItem(navigationStorageKey(uid)) || "null"),
    );
  } catch {
    return normalizeNavigationPrefs(null);
  }
}
export function saveNavigationPrefs(prefs: NavigationPrefs, uid?: string) {
  if (!uid) return false;
  try {
    localStorage.setItem(
      navigationStorageKey(uid),
      JSON.stringify(normalizeNavigationPrefs(prefs)),
    );
    window.dispatchEvent(new Event("mom-life-navigation-change"));
    return true;
  } catch {
    return false;
  }
}
export function NavigationRibbon({ user }: { user: User }) {
  const [prefs, setPrefs] = useState(() => readNavigationPrefs(user.uid)),
    [message, setMessage] = useState("");
  useEffect(() => setPrefs(readNavigationPrefs(user.uid)), [user.uid]);
  const change = (next: NavigationPrefs) => {
    const normalized = normalizeNavigationPrefs(next);
    setPrefs(normalized);
    setMessage(
      saveNavigationPrefs(normalized, user.uid)
        ? "Navigation saved for this account on this device."
        : "Storage unavailable; changes remain in this session.",
    );
  };
  const visible = prefs.order
    .map((id) => blueprintSections.find((s) => s.id === id)!)
    .filter((section) => section && isSectionReleased(section.id));
  const favorites = prefs.favorites.filter((id) => isSectionReleased(id));
  const move = (id: string, direction: -1 | 1) => {
    const ids = visible.map((section) => section.id);
    const target = ids[ids.indexOf(id) + direction];
    if (!target) return;
    const order = [...prefs.order];
    const from = order.indexOf(id),
      to = order.indexOf(target);
    [order[from], order[to]] = [order[to], order[from]];
    change({ ...prefs, order });
  };
  return (
    <section
      className="settings-focus settings-focus--ribbon"
      aria-label="Navigation Ribbon"
    >
      <h2>Navigation Ribbon</h2>
      <p>
        Reorder your section shortcuts and star favorites. Preferences are
        separate for each signed-in account on this browser; they do not sync to
        other devices.
      </p>
      <ol className="settings-ribbon" aria-label="Current section order">
        {visible.map((section) => (
          <li
            key={section.id}
            className={
              prefs.favorites.includes(section.id) ? "is-favorite" : undefined
            }
            aria-current={
              prefs.favorites.includes(section.id) ? "true" : undefined
            }
          >
            {prefs.favorites.includes(section.id) ? "★ " : ""}
            {section.title}
          </li>
        ))}
      </ol>
      <More
        title="Arrange sections and favorites"
        hint={`${favorites.length} favorite${favorites.length === 1 ? "" : "s"}`}
      >
        <ol className="settings-nav-list">
          {visible.map((section, index) => (
            <li key={section.id}>
              <span>{section.title}</span>
              <button
                type="button"
                disabled={index === 0}
                onClick={() => move(section.id, -1)}
                aria-label={`Move ${section.title} up`}
              >
                ↑
              </button>
              <button
                type="button"
                disabled={index === visible.length - 1}
                onClick={() => move(section.id, 1)}
                aria-label={`Move ${section.title} down`}
              >
                ↓
              </button>
              <button
                type="button"
                aria-pressed={prefs.favorites.includes(section.id)}
                onClick={() =>
                  change({
                    ...prefs,
                    favorites: prefs.favorites.includes(section.id)
                      ? prefs.favorites.filter((x) => x !== section.id)
                      : [...prefs.favorites, section.id],
                  })
                }
              >
                {prefs.favorites.includes(section.id)
                  ? "★ Favorite"
                  : "☆ Favorite"}
              </button>
            </li>
          ))}
        </ol>
        <button
          type="button"
          onClick={() => change(normalizeNavigationPrefs(null))}
        >
          Reset navigation
        </button>
      </More>
      <p role="status">{message}</p>
    </section>
  );
}
export function ThemeAtelier({
  theme,
  onTheme,
}: {
  theme: ThemeId;
  onTheme: (t: ThemeId) => void;
}) {
  return (
    <section
      className="settings-focus settings-focus--themes"
      aria-label="Theme Atelier"
    >
      <h2>Theme Atelier</h2>
      <p>
        Choose one of the two approved lavender themes. Your selection is stored
        on this device.
      </p>
      <div className="settings-themes">
        {(Object.keys(themes) as ThemeId[]).map((id) => (
          <button
            type="button"
            key={id}
            aria-pressed={theme === id}
            onClick={() => onTheme(id)}
          >
            <span
              className="settings-swatch"
              style={{
                background: themes[id].bg,
                color: themes[id].text,
                borderColor: themes[id].border,
              }}
            >
              Aa <span style={{ color: themes[id].accent }}>●</span>
            </span>
            <strong>{themes[id].name}</strong>
            <small>{themes[id].cat}</small>
          </button>
        ))}
      </div>
    </section>
  );
}
export function RuleWorkshop({ user }: { user: User }) {
  const [items, setItems] = useState<StoredRecord[]>([]),
    [title, setTitle] = useState(""),
    [trigger, setTrigger] = useState("task completed"),
    [action, setAction] = useState("review next task"),
    [editing, setEditing] = useState<string | null>(null),
    [busy, setBusy] = useState(false),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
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
          (r) =>
            r.moduleId === "settings-rule-drafts" &&
            r.workspaceId === "personal",
        ),
      );
    } catch {
      setError("Could not load rule drafts.");
    } finally {
      setLoading(false);
    }
  }, [user.uid]);
  useEffect(() => {
    void reload();
  }, [reload]);
  const clear = () => {
    setEditing(null);
    setTitle("");
    setTrigger("task completed");
    setAction("review next task");
  };
  async function save(e: FormEvent) {
    e.preventDefault();
    if (!repo || busy || !title.trim()) return;
    setBusy(true);
    setError("");
    try {
      const values = { title: title.trim(), trigger, action, enabled: "false" };
      if (editing) await repo.update(editing, values);
      else
        await repo.create({
          moduleId: "settings-rule-drafts",
          workspaceId: "personal",
          values,
        });
      clear();
      await reload();
    } catch {
      setError("Save failed. Draft preserved.");
    } finally {
      setBusy(false);
    }
  }
  async function remove(r: StoredRecord) {
    if (!repo || busy || !window.confirm("Delete this draft?")) return;
    setBusy(true);
    try {
      await repo.remove(r.id);
      await reload();
    } catch {
      setError("Delete failed.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section
      className="settings-focus settings-focus--rules"
      aria-label="Rule Workshop"
    >
      <h2>Rule Workshop</h2>
      <p>
        Design and preview rules safely. These drafts are{" "}
        <strong>never executed</strong>; no background automation, reminders or
        external actions occur.
      </p>
      <div className="settings-rule-flow">
        <span>When</span>
        <strong>{trigger}</strong>
        <span>Then suggest</span>
        <strong>{action}</strong>
      </div>
      <RuleSimulator trigger={trigger} action={action} />
      <More
        title={editing ? "Edit rule draft" : "Create a rule draft"}
        hint={editing ? title : "When one thing happens, suggest a next step"}
        open={editing !== null}
      >
        <form onSubmit={(e) => void save(e)}>
          <label>
            Rule name
            <input
              required
              maxLength={160}
              disabled={busy}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
          <label>
            Trigger
            <select
              disabled={busy}
              value={trigger}
              onChange={(e) => setTrigger(e.target.value)}
            >
              {ruleTriggers.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label>
            Suggested follow-up
            <select
              disabled={busy}
              value={action}
              onChange={(e) => setAction(e.target.value)}
            >
              {ruleActions.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            className="primary"
            disabled={busy || !repo || !title.trim()}
          >
            {editing ? "Save draft changes" : "Save draft"}
          </button>
          {editing && (
            <button type="button" onClick={clear}>
              Cancel
            </button>
          )}
        </form>
      </More>
      <More title="Saved rule drafts" hint={`${items.length} saved`}>
        <ul>
          {items.map((r) => (
            <li key={r.id}>
              <strong>{r.values.title}</strong>
              <span>
                {r.values.trigger} → {r.values.action}
              </span>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setEditing(r.id);
                  setTitle(r.values.title);
                  setTrigger(r.values.trigger);
                  setAction(r.values.action);
                }}
              >
                Edit
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void remove(r)}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
        {!items.length && !loading && <p>No rules drafted yet.</p>}
      </More>
      {error && <p role="alert">{error}</p>}
      {loading && <p role="status">Loading drafts...</p>}
    </section>
  );
}
export function SettingsStudio({
  user,
  kind,
  theme,
  onTheme,
}: {
  user: User;
  kind: SettingsKind;
  theme: ThemeId;
  onTheme: (t: ThemeId) => void;
}) {
  return (
    <section className="settings-studio">
      <header>
        <p className="eyebrow">Your workspace · preferences</p>
        <h1>
          {kind === "settings"
            ? "Settings"
            : kind === "navigation-customization"
              ? "Navigation Customization"
              : "Rule-Based Automations"}
        </h1>
      </header>
      {kind === "settings" ? (
        <>
          <ThemeAtelier theme={theme} onTheme={onTheme} />
          <ExportRecordsButton user={user} />
        </>
      ) : kind === "navigation-customization" ? (
        <NavigationRibbon user={user} />
      ) : (
        <RuleWorkshop user={user} />
      )}
      <p className="warning">
        Rule drafts do not run automatically. Navigation is account-specific on
        this device; theme preferences are device-local.
      </p>
    </section>
  );
}
