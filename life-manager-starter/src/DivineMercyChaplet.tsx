import { useCallback, useEffect, useState, type CSSProperties } from "react";
import type { User } from "firebase/auth";
import { db } from "./firebase";
import {
  createRecordsRepository,
  type StoredRecord,
} from "./recordsRepository";
import { More } from "./calm";
import "./mercy-experience.css";
export const mercyPhases = [
  "Opening prayers",
  "First decade",
  "Second decade",
  "Third decade",
  "Fourth decade",
  "Fifth decade",
  "Closing prayers",
] as const;
export function DivineMercyChaplet({ user }: { user: User }) {
  const [step, setStep] = useState(0),
    [items, setItems] = useState<StoredRecord[]>([]),
    [sessionId, setSessionId] = useState<string | null>(null),
    [busy, setBusy] = useState(false),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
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
      setItems(
        (await createRecordsRepository(db, user.uid).list()).filter(
          (r) =>
            r.moduleId === "divine-mercy-sessions" &&
            r.workspaceId === "personal",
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
    try {
      const values = {
        title: "Divine Mercy Chaplet",
        date: new Date().toISOString().slice(0, 10),
        phase: mercyPhases[step],
        status: step === 6 ? "completed" : "in-progress",
      };
      if (sessionId) await repo.update(sessionId, values);
      else {
        const created = await repo.create({
          moduleId: "divine-mercy-sessions",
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
    const index = mercyPhases.findIndex((p) => p === r.values.phase);
    if (index < 0) {
      setError("Cannot resume this session.");
      return;
    }
    setStep(index);
    setSessionId(r.id);
  }
  return (
    <section className="mercy-experience">
      <header>
        <p className="eyebrow">Faith · English</p>
        <h1>Divine Mercy Chaplet</h1>
        <p>Follow the five decades and save your place whenever you pause.</p>
      </header>
      <p>
        <a
          href="https://<scrubbed-url-domain>/message/devotions/praythechaplet"
          target="_blank"
          rel="noopener noreferrer"
        >
          Read the Marian Fathers’ English prayer instructions ↗
        </a>
      </p>
      {error && <p role="alert">{error}</p>}
      <div
        className="mercy-center"
        data-step={step}
        style={{ "--step": step } as CSSProperties}
      >
        <div className="mercy-sunburst" aria-hidden="true" />
        <div className="mercy-path" role="group" aria-label="Chaplet stages">
          {mercyPhases.map((phase, index) => (
            <button
              type="button"
              key={phase}
              aria-current={step === index ? "step" : undefined}
              data-state={
                step === index
                  ? "current"
                  : index < step
                    ? "past"
                    : "upcoming"
              }
              onClick={() => setStep(index)}
            >
              {phase}
            </button>
          ))}
        </div>
        <div className="mercy-focus" aria-live="polite">
          <div className="mercy-stage-copy" key={step}>
            <p>
              Stage {step + 1} of {mercyPhases.length}
            </p>
            <h2>{mercyPhases[step]}</h2>
            <p>
              {step === 0
                ? "Begin with the opening prayers."
                : step === 6
                  ? "You have reached the closing prayers."
                  : `Take your time with decade ${step}.`}
            </p>
          </div>
          <div className="mercy-track" aria-hidden="true">
            {mercyPhases.map((phase, index) => (
              <span
                key={phase}
                className={
                  "mercy-track__dot" +
                  (index === step
                    ? " is-current"
                    : index < step
                      ? " is-past"
                      : "")
                }
              />
            ))}
          </div>
          <progress value={step} max={6} />
          <div className="mercy-controls">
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
          <div className="mercy-controls">
            <button
              type="button"
              disabled={busy || !repo}
              onClick={() => void save()}
            >
              {sessionId ? "Update saved place" : "Save my place"}
            </button>
            <button
              type="button"
              onClick={() => {
                setStep(0);
                setSessionId(null);
              }}
            >
              Start anew
            </button>
          </div>
        </div>
      </div>
      <More
        title="Saved sessions"
        hint={loading ? "Loading..." : `${items.length} saved`}
      >
        {loading ? (
          <p>Loading...</p>
        ) : items.length ? (
          <ul>
            {items.slice(0, 10).map((r) => (
              <li key={r.id}>
                <span>
                  {r.values.date} · {r.values.phase}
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
        Progress companion only. Complete prayer text is provided by the
        external publisher.
      </p>
    </section>
  );
}
