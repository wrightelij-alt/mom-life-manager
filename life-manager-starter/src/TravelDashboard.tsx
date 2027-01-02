import { useEffect, useState } from "react";
import type { User } from "firebase/auth";
import { db } from "./firebase";
import {
  createRecordsRepository,
  type StoredRecord,
} from "./recordsRepository";
import { ThemedCenterpiece } from "./themed-centerpiece";
import "./travel-dashboard.css";
const travelModules = [
  "personal-travel-dashboard",
  "personal-family-vacation",
  "personal-packing-lists",
  "personal-bucket-list",
];
const routes = [
  {
    id: "personal-packing-lists",
    title: "Packing Lists",
    description: "Prepare what to bring",
  },
  {
    id: "personal-family-vacation",
    title: "Family Vacation",
    description: "Organize the trip",
  },
  {
    id: "personal-bucket-list",
    title: "Bucket List",
    description: "Keep future destinations in mind",
  },
  {
    id: "personal-travel-dashboard",
    title: "Travel Plans",
    description: "Keep a journey overview",
  },
] as const;
export function travelUpcoming(rows: StoredRecord[], today: string) {
  return rows
    .filter(
      (r) =>
        r.workspaceId === "personal" &&
        [
          "personal-travel-dashboard",
          "personal-family-vacation",
          "personal-packing-lists",
        ].includes(r.moduleId) &&
        r.values.date >= today &&
        r.values.title?.trim(),
    )
    .sort((a, b) => a.values.date.localeCompare(b.values.date))
    .slice(0, 10);
}
export function TravelDashboard({
  user,
  onNavigate,
}: {
  user: User;
  onNavigate: (page: string) => void;
}) {
  const [rows, setRows] = useState<StoredRecord[]>([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    if (!db) {
      setError("Database unavailable.");
      setLoading(false);
      return;
    }
    createRecordsRepository(db, user.uid)
      .list()
      .then((result) => {
        if (active) setRows(result.filter((r) => r.workspaceId === "personal"));
      })
      .catch(() => {
        if (active) setError("Travel overview could not load.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user.uid]);
  const now = new Date(),
    today = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0"),
    ].join("-");
  const upcoming = travelUpcoming(rows, today);
  const pins = rows.filter(
    (r) => travelModules.includes(r.moduleId) && r.values.title?.trim(),
  );
  return (
    <section className="travel-dashboard">
      <header>
        <p className="eyebrow">Personal · travel</p>
        <h1>Journey Map</h1>
        <p>
          Keep trips, packing, and future adventures connected. Planning only,
          with no booking or external accounts.
        </p>
      </header>
      <ThemedCenterpiece
        kind="map"
        feature="Journey Map"
        hint="Trips and future destinations sit on the map as pins. Pick a pin to open its page."
        items={pins.map((r) => ({
          id: r.id,
          title: r.values.title,
          meta: r.values.date || r.values.extra || r.values.stage,
          stage: r.values.stage,
          date: r.values.date || undefined,
        }))}
        emptyText="No travel entries yet. Add a trip, a packing list or a dream destination."
        onSelect={(id) => {
          const target = rows.find((r) => r.id === id);
          if (target) onNavigate(target.moduleId);
        }}
      >
        <div className="travel-journey-center">
          <strong>Where to next?</strong>
          <p>Choose a part of your journey to continue.</p>
          <div>
            {routes
              .filter((r) => r.id !== "personal-travel-dashboard")
              .map((r) => (
                <button
                  type="button"
                  key={r.id}
                  onClick={() => onNavigate(r.id)}
                >
                  <strong>{r.title} ↗</strong>
                  <small>{r.description}</small>
                </button>
              ))}
          </div>
        </div>
      </ThemedCenterpiece>
      <section className="travel-upcoming">
        <h2>Upcoming dated plans</h2>
        {loading ? (
          <p>Loading plans…</p>
        ) : upcoming.length ? (
          <ul>
            {upcoming.map((r) => (
              <li key={r.id}>
                <time>{r.values.date}</time>
                <strong>{r.values.title}</strong>
                <button type="button" onClick={() => onNavigate(r.moduleId)}>
                  Open →
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p>
            No upcoming dated travel entries. Add a date to a travel or vacation
            record to see it here.
          </p>
        )}
      </section>
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
