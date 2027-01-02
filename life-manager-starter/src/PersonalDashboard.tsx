import { useEffect, useState } from "react";
import type { User } from "firebase/auth";
import { db } from "./firebase";
import {
  createRecordsRepository,
  type StoredRecord,
} from "./recordsRepository";
import { personalSpecs, type PersonalKind } from "./PersonalSectionStudio";
import { More } from "./calm";
import { ThemedCenterpiece } from "./themed-centerpiece";
import "./personal-dashboard.css";
const areas = [
  {
    title: "Travel & experiences",
    pages: [
      "travel-dashboard",
      "packing-lists",
      "family-vacation",
      "bucket-list",
    ],
  },
  {
    title: "Seasons & celebrations",
    pages: [
      "holiday-planner",
      "christmas-center",
      "easter-and-lent",
      "wish-lists",
    ],
  },
  {
    title: "Personal growth & connection",
    pages: [
      "gratitude-journal",
      "reading-tracker",
      "hobbies",
      "personal-learning",
      "date-night-planner",
      "marriage-goals",
    ],
  },
] as const;
export function personalDashboardCount(
  rows: StoredRecord[],
  kind: PersonalKind,
) {
  return rows.filter(
    (r) => r.workspaceId === "personal" && r.moduleId === "personal-" + kind,
  ).length;
}
export function PersonalDashboard({
  user,
  onNavigate,
}: {
  user: User;
  onNavigate: (page: string) => void;
}) {
  const [rows, setRows] = useState<StoredRecord[]>([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [selectedArea, setSelectedArea] = useState("");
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
        if (active) setError("Could not load personal overview.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user.uid]);
  const total = areas.reduce(
    (sum, area) =>
      sum +
      area.pages.reduce(
        (n, id) => n + personalDashboardCount(rows, id as PersonalKind),
        0,
      ),
    0,
  );
  return (
    <section className="personal-dashboard">
      <header>
        <p className="eyebrow">Personal · private overview</p>
        <h1>Your Personal Compass</h1>
        <p>
          Find what matters without searching through separate lists. Only
          counts appear here, not journal content or personal notes.
        </p>
      </header>
      <ThemedCenterpiece
        kind="compass"
        feature="Personal Compass"
        hint="Travel · Celebrate · Grow"
        items={areas.map((area) => {
          const areaTotal = area.pages.reduce(
            (n, id) => n + personalDashboardCount(rows, id as PersonalKind),
            0,
          );
          return {
            id: area.title,
            title: area.title,
            meta: loading
              ? "Loading…"
              : `${area.pages.length} pages · ${areaTotal} entries`,
          };
        })}
        activeId={selectedArea || undefined}
        onSelect={setSelectedArea}
        emptyText="Choose a direction to open its pages below."
      >
        <p className="personal-compass-total">
          <strong>{loading ? "…" : total}</strong> saved personal entries across{" "}
          {areas.reduce((n, area) => n + area.pages.length, 0)} pages.
        </p>
      </ThemedCenterpiece>
      <div className="personal-compass-areas">
        {areas.map((area) => {
          const areaTotal = area.pages.reduce(
            (n, id) => n + personalDashboardCount(rows, id as PersonalKind),
            0,
          );
          return (
            <More
              key={area.title}
              title={area.title}
              hint={`${area.pages.length} pages · ${loading ? "…" : `${areaTotal} entries`}`}
              open={selectedArea === area.title}
            >
              {area.pages.map((id) => (
                <button
                  type="button"
                  key={id}
                  onClick={() => onNavigate("personal-" + id)}
                >
                  <strong>{personalSpecs[id as PersonalKind].title} ↗</strong>
                  <small>
                    {loading
                      ? "Loading…"
                      : `${personalDashboardCount(rows, id as PersonalKind)} saved entries`}
                  </small>
                </button>
              ))}
            </More>
          );
        })}
      </div>
      {error && <p role="alert">{error}</p>}
      <p className="warning">
        Personal records remain owner-only. No bookings, purchases or external
        account actions are initiated.
      </p>
    </section>
  );
}
