import { useCallback, useEffect, useState, type CSSProperties } from "react";
import type { User } from "firebase/auth";
import { db } from "./firebase";
import {
  createRecordsRepository,
  type StoredRecord,
} from "./recordsRepository";
import { More } from "./calm";
import { HomeUpcoming, WellnessCheckins } from "./ConnectedDashboardInsights";
import { PantryRestock } from "./PantryRestock";
import { RecurringHomeCare } from "./RecurringHomeCare";
import { HomeCareHistory } from "./HomeCareHistory";
import "./connected-section-dashboards.css";
import "./connected-dashboard-insights.css";
const homeAreas = [
  {
    title: "Cleaning & Chores",
    routes: [
      ["Cleaning Schedule", "cleaning-schedule"],
      ["Room Cleaning", "room-cleaning"],
      ["Laundry", "laundry"],
      ["Household Supplies", "household-supplies"],
    ],
  },
  {
    title: "Maintenance & Repairs",
    routes: [
      ["Home Maintenance", "home-maintenance"],
      ["Home Repairs", "home-repairs"],
    ],
  },
  {
    title: "Projects & Organization",
    routes: [
      ["Home Projects", "home-projects"],
      ["Decluttering", "decluttering"],
    ],
  },
  {
    title: "Seasonal & Outdoor",
    routes: [
      ["Yard and Garden", "yard-and-garden"],
      ["Seasonal Home Prep", "seasonal-home-prep"],
    ],
  },
] as const;
const wellnessAreas = [
  {
    title: "Move",
    routes: [
      ["Exercise Planner", "exercise-planner"],
      ["Walking Tracker", "walking-tracker"],
    ],
  },
  {
    title: "Nourish",
    routes: [
      ["Hydration Tracker", "hydration-tracker"],
      ["Nutrition Tracker", "nutrition-tracker"],
    ],
  },
  {
    title: "Reflect",
    routes: [
      ["Energy and Mood Journal", "energy-mood-journal"],
      ["Stress and Workload", "stress-and-workload"],
    ],
  },
] as const;
export function countForRoutes(
  rows: StoredRecord[],
  routes: readonly (readonly [string, string])[],
) {
  return rows.filter(
    (r) =>
      r.workspaceId === "personal" &&
      routes.some(([, id]) => id === r.moduleId),
  ).length;
}
function usePersonalRecords(user: User) {
  const [rows, setRows] = useState<StoredRecord[]>([]),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true);
  const reload = useCallback(async () => {
    if (!db) {
      setError("Database unavailable.");
      setLoading(false);
      return;
    }
    try {
      const result = await createRecordsRepository(db, user.uid).list();
      setRows(result.filter((x) => x.workspaceId === "personal"));
      setError("");
    } catch {
      setError("Could not load the overview.");
    } finally {
      setLoading(false);
    }
  }, [user.uid]);
  useEffect(() => {
    void reload();
  }, [reload]);
  return { rows, error, loading, reload };
}
export function HomeDashboard({
  user,
  onNavigate,
}: {
  user: User;
  onNavigate: (page: string) => void;
}) {
  const { rows, error, loading, reload } = usePersonalRecords(user);
  const homeCounts = homeAreas.map((area) => countForRoutes(rows, area.routes));
  const homeTotal = homeCounts.reduce((sum, n) => sum + n, 0);
  const homeStarted = loading ? 0 : homeCounts.filter((n) => n > 0).length;
  return (
    <section className="connected-dashboard">
      <header>
        <p className="eyebrow">Home · care map</p>
        <h1>A Home in Motion</h1>
        <p>Choose the area that needs care, then open the right workspace.</p>
      </header>
      <div className="home-care-map">
        <div className="home-care-heart">
          <span className="home-heart-halo" aria-hidden="true" />
          <svg
            className="home-heart-icon"
            viewBox="0 0 32 29"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M16 28C16 28 1.5 19.5 1.5 9.8 1.5 4.9 5.3 1.5 9.9 1.5c2.7 0 5 1.3 6.1 3.4 1.1-2.1 3.4-3.4 6.1-3.4 4.6 0 8.4 3.4 8.4 8.3C30.5 19.5 16 28 16 28z" />
          </svg>
          <strong>Home</strong>
          <span>Small steps, shared spaces</span>
          <span className="home-heart-count">
            {loading
              ? "…"
              : `${homeTotal} saved ${homeTotal === 1 ? "entry" : "entries"} · ${homeStarted} of ${homeAreas.length} areas started`}
          </span>
        </div>
        {homeAreas.map((area) => (
          <section key={area.title}>
            <h2>{area.title}</h2>
            <p>
              {loading
                ? "…"
                : countForRoutes(rows, area.routes) === 1
                  ? "1 saved entry"
                  : `${countForRoutes(rows, area.routes)} saved entries`}
            </p>
            <div>
              {area.routes.map(([label, id]) => (
                <button type="button" key={id} onClick={() => onNavigate(id)}>
                  {label} ↗
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
      <button type="button" onClick={() => onNavigate("household-chores")}>
        Open household chores →
      </button>
      {!loading && !error && (
        <More
          title="Home care tools"
          hint="Upcoming, repeating care, history and supplies"
        >
          <HomeUpcoming records={rows} onNavigate={onNavigate} />
          <RecurringHomeCare user={user} records={rows} onChanged={reload} />
          <HomeCareHistory records={rows} onNavigate={onNavigate} />
          <PantryRestock
            user={user}
            records={rows}
            source="household-supplies"
            onAdded={reload}
          />
        </More>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
export function WellnessDashboard({
  user,
  onNavigate,
}: {
  user: User;
  onNavigate: (page: string) => void;
}) {
  const { rows, error, loading } = usePersonalRecords(user);
  const wellnessCounts = wellnessAreas.map((area) =>
    countForRoutes(rows, area.routes),
  );
  const wellnessTotal = wellnessCounts.reduce((sum, n) => sum + n, 0);
  const wellnessStarted = loading
    ? 0
    : wellnessCounts.filter((n) => n > 0).length;
  const needle = (() => {
    if (loading) return 0;
    let x = 0,
      y = 0;
    wellnessCounts.forEach((n, i) => {
      const angle = -Math.PI / 2 + (i * Math.PI * 2) / wellnessAreas.length;
      x += Math.cos(angle) * n;
      y += Math.sin(angle) * n;
    });
    if (x === 0 && y === 0) return 0;
    return Math.round((Math.atan2(y, x) * 180) / Math.PI + 90);
  })();
  return (
    <section className="connected-dashboard">
      <header>
        <p className="eyebrow">Wellness · personal reflection</p>
        <h1>Your Balance Compass</h1>
        <p>
          Movement, daily check-ins, and reflection. No scores, medical
          conclusions, or required targets.
        </p>
      </header>
      <div className="wellness-compass">
        <div
          className="wellness-compass-center"
          style={{ "--needle": `${needle}deg` } as CSSProperties}
        >
          <span className="compass-dial" aria-hidden="true" />
          <span className="compass-needle" aria-hidden="true" />
          <span className="compass-hub" aria-hidden="true" />
          <strong>Check in with yourself</strong>
          <span>Choose what feels useful today</span>
          <span className="compass-count">
            {loading
              ? "…"
              : `${wellnessTotal} saved ${wellnessTotal === 1 ? "entry" : "entries"} · ${wellnessStarted} of ${wellnessAreas.length} areas`}
          </span>
        </div>
        {wellnessAreas.map((area) => (
          <section key={area.title}>
            <h2>{area.title}</h2>
            <p>
              {loading
                ? "…"
                : countForRoutes(rows, area.routes) === 1
                  ? "1 saved entry"
                  : `${countForRoutes(rows, area.routes)} saved entries`}
            </p>
            {area.routes.map(([label, id]) => (
              <button type="button" key={id} onClick={() => onNavigate(id)}>
                {label} ↗
              </button>
            ))}
          </section>
        ))}
      </div>
      {!loading && !error && (
        <More title="Recent check-ins" hint="Gentle notes, no scores">
          <WellnessCheckins records={rows} onNavigate={onNavigate} />
        </More>
      )}
      {error && <p role="alert">{error}</p>}
      <p className="warning">
        Personal tracking only. This is not medical advice or diagnosis.
      </p>
    </section>
  );
}
