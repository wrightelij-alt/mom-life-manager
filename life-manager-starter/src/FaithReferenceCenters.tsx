import { useCallback, useEffect, useMemo, useState } from "react";
import type { User } from "firebase/auth";
import { db } from "./firebase";
import {
  createRecordsRepository,
  type StoredRecord,
} from "./recordsRepository";
import { Medallion, More } from "./calm";
import "./faith-reference-centers.css";
const calendarPage =
  "https://<scrubbed-url-domain>/committees/divine-worship/liturgical-calendar";
const saintsIndex =
  "https://<scrubbed-url-domain>/news_services/liturgy/documents/index_saints_en.html";
const saintsArchive =
  "https://<scrubbed-url-domain>/news_services/liturgy/saints/index_saints_en.html";
const saints = [
  { name: "Josephine Bakhita", source: "Vatican saints index (2000)" },
  { name: "Katharine Drexel", source: "Vatican saints index (2000)" },
  { name: "Pio da Pietrelcina", source: "Vatican saints index (2002)" },
  {
    name: "Marguerite Bourgeoys",
    source: "Vatican canonizations archive (1982)",
  },
  { name: "Jeanne Delanoue", source: "Vatican canonizations archive (1982)" },
  {
    name: "Francis Anthony Fasani",
    source: "Vatican canonizations archive (1986)",
  },
];
export function calendarPdf(year: number) {
  return Number.isInteger(year) && year >= 2026 && year <= 2028
    ? "https://<scrubbed-url-domain>/resources/" + year + "cal.pdf"
    : null;
}
export function FaithLiturgicalCalendar() {
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(
      currentYear >= 2026 && currentYear <= 2028 ? currentYear : 2028,
    ),
    [embed, setEmbed] = useState(false);
  const pdf = calendarPdf(year);
  return (
    <section className="faith-reference-center">
      <Medallion
        feature="United States Liturgical Calendar"
        count={year}
        label="calendar year"
        hint="The USCCB publishes the official English calendar listing daily celebrations, ranks, colors and lectionary references."
      />
      <div className="faith-reference-controls">
        <label>
          Calendar year{" "}
          <select
            value={year}
            onChange={(e) => {
              setYear(Number(e.target.value));
              setEmbed(false);
            }}
          >
            {[2026, 2027, 2028].map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </label>
        <a href={pdf || calendarPage} target="_blank" rel="noopener noreferrer">
          Open {year} official calendar PDF ↗
        </a>
        <button
          type="button"
          onClick={() => setEmbed((v) => !v)}
          aria-expanded={embed}
        >
          {embed ? "Close calendar preview" : "Try calendar preview"}
        </button>
      </div>
      {embed && pdf && (
        <div className="faith-reference-embed">
          <p>
            Some browsers or publishers block embedded PDFs. The direct PDF link
            above always remains available.
          </p>
          <iframe
            title={"USCCB " + year + " liturgical calendar"}
            src={pdf}
            loading="lazy"
            referrerPolicy="no-referrer"
          />
        </div>
      )}
      <More title="Calendar notes and index" hint="USCCB updates">
        <p>
          <a href={calendarPage} target="_blank" rel="noopener noreferrer">
            USCCB calendar index and updates ↗
          </a>
        </p>
        <p className="faith-reference-note">
          Publisher-hosted calendar, not a generated local calendar. Consult
          your diocese for local observances.
        </p>
      </More>
    </section>
  );
}
export function FaithSaintsExplorer() {
  const [query, setQuery] = useState(""),
    [embed, setEmbed] = useState(false);
  const results = useMemo(
    () =>
      saints.filter((s) =>
        s.name.toLowerCase().includes(query.trim().toLowerCase()),
      ),
    [query],
  );
  return (
    <section className="faith-reference-center">
      <Medallion
        feature="Explore Saints"
        count={results.length}
        label={`of ${saints.length} starting saints`}
        hint="A small English-language starting collection drawn from Vatican canonization indexes. Follow the source to read a biography in the publisher's own words."
      />
      <label>
        Find a saint
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search names"
        />
      </label>
      {results.length ? (
        <ul className="faith-saints-list">
          {results.map((s) => (
            <li key={s.name}>
              <strong>{s.name}</strong>
              <span>{s.source}</span>
              <a
                href={
                  s.source.includes("archive") ? saintsArchive : saintsIndex
                }
                target="_blank"
                rel="noopener noreferrer"
              >
                Find biography at Vatican ↗
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p>
          No names match this small starting collection. Use the complete
          Vatican index below.
        </p>
      )}
      <p>
        <a href={saintsIndex} target="_blank" rel="noopener noreferrer">
          Open complete Vatican saints index ↗
        </a>
      </p>
      <More title="Preview the Vatican index" hint="Optional embedded view">
        <button
          type="button"
          aria-expanded={embed}
          onClick={() => setEmbed((v) => !v)}
        >
          {embed ? "Close Vatican index preview" : "Try Vatican index preview"}
        </button>
        {embed && (
          <div className="faith-reference-embed">
            <p>If the Vatican blocks framing, open the index directly above.</p>
            <iframe
              title="Vatican saints index"
              src={saintsIndex}
              loading="lazy"
              referrerPolicy="no-referrer"
              sandbox="allow-scripts allow-forms"
            />
          </div>
        )}
      </More>
    </section>
  );
}
export function summarizeFaithHome(rows: StoredRecord[]) {
  const personal = rows.filter((r) => r.workspaceId === "personal");
  return {
    intentions: personal.filter((r) =>
      ["prayers", "faith-prayer-intentions", "prayer-intentions"].includes(
        r.moduleId,
      ),
    ).length,
    reflections: personal.filter((r) =>
      ["faith-spiritual-journal", "spiritual-reflection"].includes(r.moduleId),
    ).length,
    sessions: personal.filter((r) =>
      ["rosary-sessions", "divine-mercy-sessions"].includes(r.moduleId),
    ).length,
  };
}
export function FaithCatholicHome({
  user,
  onNavigate,
}: {
  user: User;
  onNavigate?: (page: string) => void;
}) {
  const [rows, setRows] = useState<StoredRecord[]>([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  const refresh = useCallback(async () => {
    setLoading(true);
    if (!db) {
      setError("Saved information is unavailable.");
      setLoading(false);
      return;
    }
    try {
      setRows(await createRecordsRepository(db, user.uid).list());
      setError("");
    } catch {
      setError("Could not load your saved Faith information.");
    } finally {
      setLoading(false);
    }
  }, [user.uid]);
  useEffect(() => {
    void refresh();
  }, [refresh]);
  const summary = useMemo(() => summarizeFaithHome(rows), [rows]);
  const links = [
    { page: "faith-prayer-dashboard", label: "Prayer Dashboard" },
    { page: "faith-daily-mass-readings", label: "Daily Mass Readings" },
    { page: "faith-liturgical-calendar", label: "Liturgical Calendar" },
    { page: "faith-saints-library", label: "Saints Library" },
    { page: "faith-liturgy-of-the-hours", label: "Liturgy of the Hours" },
    { page: "faith-prayer-intentions", label: "Faith Prayer Intentions" },
    { page: "prayer-intentions", label: "Earlier Prayer Intentions" },
  ];
  return (
    <section className="faith-reference-center">
      <h2>Faith at a glance</h2>
      {error && <p role="alert">{error}</p>}
      {loading ? (
        <p role="status">Loading saved Faith information...</p>
      ) : (
        !error && (
          <div className="faith-home-summary">
            <p>
              <strong>{summary.intentions}</strong> saved intentions
            </p>
            <p>
              <strong>{summary.reflections}</strong> reflections
            </p>
            <p>
              <strong>{summary.sessions}</strong> prayer sessions
            </p>
          </div>
        )
      )}
      <button type="button" onClick={() => void refresh()} disabled={loading}>
        Refresh overview
      </button>
      <More
        title="Continue where you need to"
        hint={`${links.length} Faith pages`}
      >
        <div className="faith-home-links">
          {links.map((l) => (
            <button
              key={l.page}
              type="button"
              disabled={!onNavigate}
              onClick={() => onNavigate?.(l.page)}
            >
              {l.label} →
            </button>
          ))}
        </div>
      </More>
      <p className="faith-reference-note">
        Counts reflect existing account records, including earlier prayer
        intentions. No entries are migrated or duplicated.
      </p>
    </section>
  );
}
