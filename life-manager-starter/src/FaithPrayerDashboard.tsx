import { useCallback, useEffect, useMemo, useState } from "react";
import type { User } from "firebase/auth";
import { db } from "./firebase";
import {
  createRecordsRepository,
  type StoredRecord,
} from "./recordsRepository";
import { More } from "./calm";
import "./faith-prayer-dashboard.css";
export type PrayerSummary = {
  intentions: StoredRecord[];
  reflections: StoredRecord[];
  sessions: StoredRecord[];
};
export function summarizePrayerRecords(records: StoredRecord[]): PrayerSummary {
  const personal = records.filter((row) => row.workspaceId === "personal");
  return {
    intentions: personal.filter((row) =>
      ["prayers", "faith-prayer-intentions", "prayer-intentions"].includes(
        row.moduleId,
      ),
    ),
    reflections: personal.filter((row) =>
      [
        "spiritual-reflection",
        "faith-spiritual-journal",
        "faith-homily-notes",
      ].includes(row.moduleId),
    ),
    sessions: personal.filter((row) =>
      ["rosary-sessions", "divine-mercy-sessions"].includes(row.moduleId),
    ),
  };
}
const destinations = [
  {
    label: "Prayer Intentions",
    page: "faith-prayer-intentions",
    description: "Keep the people and needs you are praying for close.",
  },
  {
    label: "Rosary Companion",
    page: "faith-rosary-companion",
    description: "Continue a Rosary session.",
  },
  {
    label: "Divine Mercy Chaplet",
    page: "faith-divine-mercy-chaplet",
    description: "Return to the Chaplet.",
  },
  {
    label: "Spiritual Journal",
    page: "faith-spiritual-journal",
    description: "Write a reflection.",
  },
  {
    label: "Daily Mass Readings",
    page: "faith-daily-mass-readings",
    description: "Read today’s English Mass readings.",
  },
  {
    label: "Liturgy of the Hours",
    page: "faith-liturgy-of-the-hours",
    description: "Open English prayer resources.",
  },
];
export function FaithPrayerDashboard({
  user,
  onNavigate,
}: {
  user: User;
  onNavigate: (page: string) => void;
}) {
  const [records, setRecords] = useState<StoredRecord[]>([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  const refresh = useCallback(async () => {
    if (!db) {
      setError("Saved prayer information is unavailable.");
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      setRecords(await createRecordsRepository(db, user.uid).list());
      setError("");
    } catch {
      setError("Could not load saved prayer information. Please retry.");
    } finally {
      setLoading(false);
    }
  }, [user.uid]);
  useEffect(() => {
    void refresh();
  }, [refresh]);
  const summary = useMemo(() => summarizePrayerRecords(records), [records]);
  const recent = useMemo(
    () =>
      records
        .filter(
          (row) =>
            row.workspaceId === "personal" &&
            [
              "prayers",
              "faith-prayer-intentions",
              "prayer-intentions",
              "spiritual-reflection",
              "faith-spiritual-journal",
              "faith-homily-notes",
            ].includes(row.moduleId),
        )
        .slice(0, 5),
    [records],
  );
  return (
    <section className="faith-prayer-dashboard">
      <header>
        <p className="eyebrow">Faith · Prayer</p>
        <h1>Prayer Dashboard</h1>
        <p>
          A simple place to return to your intentions, reflections, and prayer
          companions.
        </p>
        <button type="button" onClick={() => void refresh()} disabled={loading}>
          Refresh saved information
        </button>
      </header>
      {error && <p role="alert">{error}</p>}
      {loading ? (
        <p role="status">Loading your prayer overview...</p>
      ) : (
        !error && (
          <>
            <div
              className="faith-prayer-summary"
              aria-label="Saved prayer overview"
            >
              <article>
                <strong>{summary.intentions.length}</strong>
                <span>Saved intentions, including earlier entries</span>
                <button
                  type="button"
                  onClick={() => onNavigate("faith-prayer-intentions")}
                >
                  Open Faith intentions
                </button>
              </article>
              <article>
                <strong>{summary.reflections.length}</strong>
                <span>Reflections and homily notes</span>
                <button
                  type="button"
                  onClick={() => onNavigate("faith-spiritual-journal")}
                >
                  Open journal
                </button>
              </article>
              <article>
                <strong>{summary.sessions.length}</strong>
                <span>Saved prayer sessions</span>
                <button
                  type="button"
                  onClick={() => onNavigate("faith-rosary-companion")}
                >
                  Open Rosary
                </button>
              </article>
            </div>
            <More
              title="Earlier entries"
              hint="Older intentions and reflections"
            >
              <div className="faith-prayer-links">
                <button
                  type="button"
                  onClick={() => onNavigate("prayer-intentions")}
                >
                  Open earlier intentions
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate("spiritual-home")}
                >
                  Open earlier reflections
                </button>
              </div>
            </More>
          </>
        )
      )}
      {!loading && !error && (
        <More
          title="Recently saved"
          hint={recent.length ? `${recent.length} recent entries` : "None yet"}
        >
          {recent.length ? (
            <ul>
              {recent.map((row) => (
                <li key={row.id}>
                  <strong>{row.values.title || "Untitled entry"}</strong>
                  <span>
                    {[
                      "prayers",
                      "faith-prayer-intentions",
                      "prayer-intentions",
                    ].includes(row.moduleId)
                      ? "Intention"
                      : row.moduleId.includes("homily")
                        ? "Homily note"
                        : "Reflection"}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p>
              No saved intentions or reflections yet. You can begin with a
              private intention or journal entry.
            </p>
          )}
        </More>
      )}
      <More
        title="Choose a next step"
        hint={`${destinations.length} prayer pages`}
      >
        <div className="faith-prayer-links">
          {destinations.map((item) => (
            <button
              type="button"
              key={item.page}
              onClick={() => onNavigate(item.page)}
            >
              <strong>{item.label}</strong>
              <span>{item.description}</span>
            </button>
          ))}
        </div>
      </More>
      <p className="faith-prayer-note">
        Only your signed-in account’s saved records appear here. Older prayer
        entries remain editable in their original workspace; nothing has been
        copied or duplicated.
      </p>
    </section>
  );
}
