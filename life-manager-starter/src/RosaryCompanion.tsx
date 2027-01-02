import { useCallback, useEffect, useState, type CSSProperties } from "react";
import type { User } from "firebase/auth";
import { db } from "./firebase";
import {
  createRecordsRepository,
  type StoredRecord,
} from "./recordsRepository";
import { More } from "./calm";
import "./rosary-experience.css";
export const mysteries = {
  Joyful: [
    "The Annunciation",
    "The Visitation",
    "The Nativity",
    "The Presentation in the Temple",
    "The Finding in the Temple",
  ],
  Luminous: [
    "The Baptism of Jesus",
    "The Wedding at Cana",
    "The Proclamation of the Kingdom",
    "The Transfiguration",
    "The Institution of the Eucharist",
  ],
  Sorrowful: [
    "The Agony in the Garden",
    "The Scourging at the Pillar",
    "The Crowning with Thorns",
    "The Carrying of the Cross",
    "The Crucifixion",
  ],
  Glorious: [
    "The Resurrection",
    "The Ascension",
    "The Descent of the Holy Spirit",
    "The Assumption of Mary",
    "The Coronation of Mary",
  ],
} as const;
type MysterySet = keyof typeof mysteries;
const sets = Object.keys(mysteries) as MysterySet[];
const steps = [
  "Opening",
  "First decade",
  "Second decade",
  "Third decade",
  "Fourth decade",
  "Fifth decade",
  "Closing",
] as const;
export const rosaryStepCount = steps.length;
export function RosaryCompanion({ user }: { user: User }) {
  const [set, setSet] = useState<MysterySet>("Joyful"),
    [step, setStep] = useState(0),
    [sessions, setSessions] = useState<StoredRecord[]>([]),
    [busy, setBusy] = useState(false),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [sessionId, setSessionId] = useState<string | null>(null);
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
      setSessions(
        (await createRecordsRepository(db, user.uid).list()).filter(
          (r) =>
            r.moduleId === "rosary-sessions" && r.workspaceId === "personal",
        ),
      );
    } catch {
      setError("Could not load saved sessions.");
    } finally {
      setLoading(false);
    }
  }, [user.uid]);
  useEffect(() => {
    void load();
  }, [load]);
  async function save() {
    if (!repo || busy) return;
    setBusy(true);
    setError("");
    try {
      const values = {
        title: `${set} mysteries`,
        step: String(step),
        status: step === 6 ? "completed" : "in-progress",
        date: new Date().toISOString().slice(0, 10),
      };
      if (sessionId) await repo.update(sessionId, values);
      else {
        const created = await repo.create({
          moduleId: "rosary-sessions",
          workspaceId: "personal",
          values,
        });
        setSessionId(created.id);
      }
      await load();
    } catch {
      setError("Could not save. Your progress remains on screen.");
    } finally {
      setBusy(false);
    }
  }
  function resume(r: StoredRecord) {
    const found = sets.find((s) => r.values.title === s + " mysteries"),
      saved = Number(r.values.step);
    if (!found || !Number.isInteger(saved) || saved < 0 || saved > 6) {
      setError("Cannot resume this session.");
      return;
    }
    setSet(found);
    setStep(saved);
    setSessionId(r.id);
  }
  function startOver() {
    setStep(0);
    setSessionId(null);
  }
  const mystery = step >= 1 && step <= 5 ? mysteries[set][step - 1] : null;
  return (
    <section className="rosary-experience">
      <header className="rosary-heading">
        <p className="eyebrow">Faith · English</p>
        <h1>Rosary Companion</h1>
        <p>
          Choose a set of mysteries and move through five decades at your own
          pace.
        </p>
      </header>
      {error && <p role="alert">{error}</p>}
      <div className="rosary-set-switch" role="group" aria-label="Mystery set">
        {sets.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={set === s}
            onClick={() => {
              setSet(s);
              startOver();
            }}
          >
            {s}
          </button>
        ))}
      </div>
      <div className="rosary-stage">
        <div className="rosary-beads" aria-hidden="true">
          <span className="rosary-beads__cross">✝</span>
          {mysteries[set].map((name, d) => (
            <span
              key={name}
              className={
                "rosary-decade-beads" +
                (step === d + 1
                  ? " is-current"
                  : step > d + 1
                    ? " is-past"
                    : "")
              }
            >
              <b className="rosary-our-father" />
              {Array.from({ length: 10 }, (_, b) => (
                <i key={b} style={{ "--b": b } as CSSProperties} />
              ))}
            </span>
          ))}
          <span className="rosary-beads__medal" />
        </div>
        <div className="rosary-decade-path">
          <button
            type="button"
            aria-current={step === 0 ? "step" : undefined}
            data-state={
              step === 0 ? "current" : step > 0 ? "past" : "upcoming"
            }
            onClick={() => setStep(0)}
          >
            Opening
          </button>
          <div className="rosary-decade-list">
            {mysteries[set].map((name, i) => (
              <button
                type="button"
                key={name}
                aria-current={step === i + 1 ? "step" : undefined}
                data-state={
                  step === i + 1
                    ? "current"
                    : step > i + 1
                      ? "past"
                      : "upcoming"
                }
                onClick={() => setStep(i + 1)}
              >
                <span className="rosary-decade-number">{i + 1}</span>
                {name}
              </button>
            ))}
          </div>
          <button
            type="button"
            aria-current={step === 6 ? "step" : undefined}
            data-state={step === 6 ? "current" : "upcoming"}
            onClick={() => setStep(6)}
          >
            Closing
          </button>
        </div>
        <div className="rosary-focus" aria-live="polite">
          <div className="rosary-mystery" key={`${set}-${step}`}>
            <p>
              {set} mysteries · {steps[step]}
            </p>
            <h2>
              {mystery ||
                (step === 0 ? "Begin with prayer" : "Close in gratitude")}
            </h2>
            <p>
              {mystery
                ? "Reflect on this mystery before moving forward."
                : step === 0
                  ? "Take a moment to settle into prayer."
                  : "You have reached the closing stage."}
            </p>
          </div>
          <progress max={6} value={step} />
          <div className="rosary-actions">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => s - 1)}
            >
              Previous
            </button>
            <button
              type="button"
              disabled={step === 6}
              onClick={() => setStep((s) => s + 1)}
            >
              Continue
            </button>
          </div>
          <div className="rosary-save-actions">
            <button
              type="button"
              disabled={busy || !repo}
              onClick={() => void save()}
            >
              {sessionId ? "Update saved session" : "Save my place"}
            </button>
            <button type="button" onClick={startOver}>
              New Rosary
            </button>
          </div>
        </div>
      </div>
      <More
        title="Saved sessions"
        hint={loading ? "Loading..." : `${sessions.length} saved`}
      >
        {loading ? (
          <p>Loading...</p>
        ) : sessions.length ? (
          <ul>
            {sessions.slice(0, 10).map((r) => (
              <li key={r.id}>
                <span>
                  {r.values.date} · {r.values.title}
                </span>
                <button type="button" onClick={() => resume(r)}>
                  Resume
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p>No saved sessions yet.</p>
        )}
      </More>
      <p className="warning">
        Mystery and progress companion, not a reproduction of complete
        copyrighted prayer texts.
      </p>
    </section>
  );
}
