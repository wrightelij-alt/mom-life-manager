import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { User } from "firebase/auth";
import { db } from "./firebase";
import {
  createRecordsRepository,
  type StoredRecord,
} from "./recordsRepository";
import {
  FaithLiturgicalCalendar,
  FaithSaintsExplorer,
  FaithCatholicHome,
} from "./FaithReferenceCenters";
import { More } from "./calm";
import { ThemedCenterpiece } from "./themed-centerpiece";
import "./faith-english.css";
const sources = {
  readings: {
    label: "USCCB Daily Mass Readings",
    url: "https://<scrubbed-url-domain>/daily-bible-reading",
  },
  hours: {
    label: "English iBreviary",
    url: "https://<scrubbed-url-domain>/m2/breviario.php?lang=en",
  },
  office: {
    label: "Divine Office in English",
    url: "https://<scrubbed-url-domain>",
  },
  calendar: {
    label: "USCCB Liturgical Calendar",
    url: "https://<scrubbed-url-domain>/committees/divine-worship/liturgical-calendar",
  },
  saints: {
    label: "Vatican Saints Biographies",
    url: "https://<scrubbed-url-domain>/news_services/liturgy/documents/index_saints_en.html",
  },
  year: {
    label: "USCCB Liturgical Year",
    url: "https://<scrubbed-url-domain>/prayer-worship/liturgical-year",
  },
} as const;
export const faithPages = {
  "catholic-home-dashboard": {
    title: "Catholic Home Dashboard",
    intro: "A quiet starting place for prayer and the Church year.",
    resources: ["readings", "hours", "calendar"],
    journal: false,
  },
  "daily-mass-readings": {
    title: "Daily Mass Readings",
    intro:
      "Read the current English Mass readings from the United States Conference of Catholic Bishops.",
    resources: ["readings"],
    journal: false,
  },
  "prayer-dashboard": {
    title: "Prayer Dashboard",
    intro: "Return to the prayers and intentions that shape your day.",
    resources: ["hours", "office"],
    journal: false,
  },
  "rosary-companion": {
    title: "Rosary Companion",
    intro:
      "Keep a private record of prayer intentions and reflections. Choose the mysteries using your preferred prayer resource.",
    resources: ["office"],
    journal: true,
  },
  "divine-mercy-chaplet": {
    title: "Divine Mercy Chaplet",
    intro: "A quiet place to note intentions and return to prayer.",
    resources: ["office"],
    journal: true,
  },
  "liturgy-of-the-hours": {
    title: "Liturgy of the Hours",
    intro:
      "Choose an hour of prayer and open the English texts from their publisher.",
    resources: ["hours", "office"],
    journal: false,
  },
  "prayer-intentions": {
    title: "Prayer Intentions",
    intro: "Keep intentions private and revisit them as needed.",
    resources: [],
    journal: true,
  },
  "spiritual-journal": {
    title: "Spiritual Journal",
    intro: "Record reflections and return to them over time.",
    resources: [],
    journal: true,
  },
  "saints-library": {
    title: "Saints Library",
    intro:
      "Explore English biographies published by the Vatican and save personal notes.",
    resources: ["saints"],
    journal: true,
  },
  "liturgical-calendar": {
    title: "Liturgical Calendar",
    intro:
      "Consult the United States liturgical calendar and its official celebrations.",
    resources: ["calendar", "year"],
    journal: false,
  },
  "confession-planner": {
    title: "Confession Planner",
    intro:
      "Private preparation notes, without replacing the sacrament or professional spiritual guidance.",
    resources: [],
    journal: true,
  },
  "adoration-planner": {
    title: "Adoration Planner",
    intro: "Prepare a quiet time for prayer and record your intentions.",
    resources: [],
    journal: true,
  },
  "catholic-family-activities": {
    title: "Catholic Family Activities",
    intro: "Plan faith-centered family activities and remember what worked.",
    resources: ["calendar"],
    journal: true,
  },
  "homily-notes": {
    title: "Homily Notes",
    intro: "Keep notes from homilies you attended or listened to.",
    resources: ["readings"],
    journal: true,
  },
  "retreat-planner": {
    title: "Retreat Planner",
    intro: "Organize retreat ideas, dates, and personal reflections.",
    resources: [],
    journal: true,
  },
  "spiritual-goals": {
    title: "Spiritual Goals",
    intro: "Keep gentle, practical intentions and reflect on progress.",
    resources: [],
    journal: true,
  },
} as const;
export type FaithPageId = keyof typeof faithPages;
export function faithModule(id: FaithPageId) {
  return "faith-" + id;
}
export function faithSaved(rows: StoredRecord[], id: FaithPageId) {
  return rows.filter(
    (r) => r.workspaceId === "personal" && r.moduleId === faithModule(id),
  );
}
export function FaithEnglishPage({
  user,
  page,
  onNavigate,
}: {
  user: User;
  page: FaithPageId;
  onNavigate?: (page: string) => void;
}) {
  const spec = faithPages[page];
  const [rows, setRows] = useState<StoredRecord[]>([]),
    [title, setTitle] = useState(""),
    [details, setDetails] = useState(""),
    [date, setDate] = useState(""),
    [editing, setEditing] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true),
    [embedded, setEmbedded] = useState<string | null>(null),
    [hour, setHour] = useState("Morning Prayer"),
    [focused, setFocused] = useState<string | null>(null);
  const repo = db ? createRecordsRepository(db, user.uid) : null;
  const reload = useCallback(async () => {
    if (!db) {
      setError("Database unavailable.");
      setLoading(false);
      return;
    }
    try {
      setRows(
        faithSaved(await createRecordsRepository(db, user.uid).list(), page),
      );
      setError("");
    } catch {
      setError("Could not load saved Faith notes.");
    } finally {
      setLoading(false);
    }
  }, [user.uid, page]);
  useEffect(() => {
    void reload();
  }, [reload]);
  const clear = () => {
    setTitle("");
    setDetails("");
    setDate("");
    setEditing("");
  };
  async function save(e: FormEvent) {
    e.preventDefault();
    if (!repo || busy || !title.trim()) return;
    setBusy(true);
    try {
      const values = { title: title.trim(), details: details.trim(), date };
      if (editing) {
        const original = rows.find((r) => r.id === editing);
        await repo.update(editing, { ...original?.values, ...values });
      } else {
        const created = await repo.create({
          moduleId: faithModule(page),
          workspaceId: "personal",
          values,
        });
        setFocused(created.id);
      }
      clear();
      await reload();
    } catch {
      setError("Could not save. Your form has been preserved.");
    } finally {
      setBusy(false);
    }
  }
  async function remove(r: StoredRecord) {
    if (!repo || busy || !window.confirm("Delete this private entry?")) return;
    setBusy(true);
    try {
      await repo.remove(r.id);
      await reload();
    } catch {
      setError("Could not delete entry.");
    } finally {
      setBusy(false);
    }
  }
  const links = spec.resources.map((key) => sources[key]);
  const sourceCard = (link: { label: string; url: string }) => (
    <article key={link.url}>
      <h3>{link.label}</h3>
      <a href={link.url} target="_blank" rel="noopener noreferrer">
        Open English source ↗
      </a>
      <button
        type="button"
        aria-pressed={embedded === link.url}
        onClick={() => setEmbedded(embedded === link.url ? null : link.url)}
      >
        {embedded === link.url ? "Close embedded view" : "Try embedded view"}
      </button>
    </article>
  );
  const activeNote = rows.find((r) => r.id === focused) ?? rows[0];
  return (
    <section className="faith-english">
      <header>
        <p className="eyebrow">Faith · English</p>
        <h1>{spec.title}</h1>
        <p>{spec.intro}</p>
      </header>
      {onNavigate && (
        <More title="Faith shortcuts" hint="Home, readings and prayers">
          <nav aria-label="Faith shortcuts" className="faith-shortcut-list">
            <button
              type="button"
              onClick={() => onNavigate("faith-catholic-home-dashboard")}
            >
              Faith Home
            </button>
            <button
              type="button"
              onClick={() => onNavigate("faith-daily-mass-readings")}
            >
              Daily Readings
            </button>
            <button
              type="button"
              onClick={() => onNavigate("faith-liturgy-of-the-hours")}
            >
              Liturgy of the Hours
            </button>
            <button
              type="button"
              onClick={() => onNavigate("faith-prayer-dashboard")}
            >
              Prayer Dashboard
            </button>
          </nav>
        </More>
      )}
      {page === "catholic-home-dashboard" && (
        <FaithCatholicHome user={user} onNavigate={onNavigate} />
      )}
      {page === "liturgical-calendar" && <FaithLiturgicalCalendar />}
      {page === "saints-library" && <FaithSaintsExplorer />}
      {page === "liturgy-of-the-hours" && (
        <label>
          Prayer hour
          <select value={hour} onChange={(e) => setHour(e.target.value)}>
            {[
              "Office of Readings",
              "Morning Prayer",
              "Midmorning Prayer",
              "Midday Prayer",
              "Midafternoon Prayer",
              "Evening Prayer",
              "Night Prayer",
            ].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
      )}
      {page === "liturgy-of-the-hours" && (
        <p>
          Selected: {hour}. Select this hour on the English publisher's website;
          the choice is not transferred automatically.
        </p>
      )}
      {links.length > 0 && (
        <section className="faith-sources">
          <h2>English reference and prayer resources</h2>
          <p>
            These resources contain the live material. Their publishers control
            the content, language options, and embedding permissions.
          </p>
          <div className="faith-source-buttons">
            {links[0] && sourceCard(links[0])}
          </div>
          {links.length > 1 && (
            <More
              title="More English resources"
              hint={`${links.length - 1} more source${links.length - 1 === 1 ? "" : "s"}`}
            >
              <div className="faith-source-buttons">
                {links.slice(1).map((link) => sourceCard(link))}
              </div>
            </More>
          )}
          {embedded && (
            <div className="faith-embed">
              <p>
                Embedded view is optional. If the publisher blocks frames or the
                page stays blank, use the external link above.
              </p>
              <iframe
                title="External English Catholic resource"
                src={embedded}
                loading="lazy"
                referrerPolicy="no-referrer"
                sandbox="allow-forms allow-scripts"
              />
            </div>
          )}
        </section>
      )}
      {page === "prayer-intentions" && onNavigate && (
        <button type="button" onClick={() => onNavigate("prayer-intentions")}>
          Open existing Prayer Intentions →
        </button>
      )}
      {spec.journal && (
        <section className="faith-notebook">
          <ThemedCenterpiece
            kind="journal"
            feature={
              page === "prayer-intentions" ? "Prayer Intentions" : "Prayer Journal"
            }
            hint="Your words stay private on this page."
            activeId={activeNote?.id}
            onSelect={setFocused}
            items={rows.map((r) => ({
              id: r.id,
              title: r.values.title,
              date: r.values.date || undefined,
              meta: r.values.date || "saved note",
              body: r.values.details || undefined,
            }))}
            emptyText="No entries saved yet. Add a private note when you have something to remember."
            actions={
              activeNote ? (
                <>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setFocused(activeNote.id);
                      setEditing(activeNote.id);
                      setTitle(activeNote.values.title);
                      setDetails(activeNote.values.details || "");
                      setDate(activeNote.values.date || "");
                    }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void remove(activeNote)}
                  >
                    Delete
                  </button>
                </>
              ) : null
            }
          />
          <More
            title={editing ? "Edit note" : "Add a private note"}
            hint={editing ? title : "A title, a date and your words"}
            open={editing !== ""}
          >
          <form onSubmit={(e) => void save(e)}>
            <label>
              Title
              <input
                required
                maxLength={160}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>
            <label>
              Date (optional)
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>
            <label>
              Notes
              <textarea
                rows={4}
                maxLength={4000}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
              />
            </label>
            <button disabled={busy || !repo || !title.trim()}>
              {editing ? "Save changes" : "Save entry"}
            </button>
            {editing && (
              <button type="button" onClick={clear}>
                Cancel edit
              </button>
            )}
          </form>
          </More>
          {loading && <p role="status">Loading saved entries...</p>}
        </section>
      )}
      {error && <p role="alert">{error}</p>}
      <p className="warning">
        English-first preview. No invented readings or copyrighted prayer
        translations are stored in the app. External sites may not permit
        embedding.
      </p>
    </section>
  );
}
