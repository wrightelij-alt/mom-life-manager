import { useCallback, useEffect, useState } from "react";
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
  return (
    <section className="connected-dashboard">
      <header>
        <p className="eyebrow">Home · care map</p>
        <h1>A Home in Motion</h1>
        <p>Choose the area that needs care, then open the right workspace.</p>
      </header>
      <div className="home-care-map">
        <div className="home-care-heart">
          <strong>Home</strong>
          <span>Small steps, shared spaces</span>
        </div>
        {homeAreas.map((area) => (
          <section key={area.title}>
            <h2>{area.title}</h2>
            <p>
              {loading ? "…" : countForRoutes(rows, area.routes)} saved entries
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
        <div className="wellness-compass-center">
          <strong>Check in with yourself</strong>
          <span>Choose what feels useful today</span>
        </div>
        {wellnessAreas.map((area) => (
          <section key={area.title}>
            <h2>{area.title}</h2>
            <p>
              {loading ? "…" : countForRoutes(rows, area.routes)} saved entries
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
