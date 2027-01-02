import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { type User } from "firebase/auth";
import { visibleModules, canAccessModule } from "./registry";
import { AuthGate } from "./AuthGate";
import { RecordsPage } from "./RecordsPage";
import { ConnectionNotice } from "./ConnectionNotice";
import { TodayDashboard } from "./TodayDashboard";
import { DayOutlook } from "./DayOutlook";
import { MasterCalendar } from "./MasterCalendar";
import { KitchenDashboard } from "./KitchenDashboard";
import { HomeDashboard, WellnessDashboard } from "./ConnectedSectionDashboards";
import { FamilyDashboard } from "./FamilyDashboard";
import { FamilyMeetingBoard } from "./FamilyMeetingBoard";
import { PersonalDashboard } from "./PersonalDashboard";
import { TravelDashboard } from "./TravelDashboard";
import { PackingChecklist } from "./PackingChecklist";
import { ReadingShelf } from "./ReadingShelf";
import { PersonalLearning } from "./PersonalLearning";
import { HabitCheckins } from "./HabitCheckins";
import { RoutineLoop } from "./RoutineLoop";
import { PlanningStudio, type PlanningKind } from "./PlanningStudio";
import { FamilyStudio, familySpecs, type FamilyKind } from "./FamilyStudio";
import {
  PersonalSectionStudio,
  personalSpecs,
  type PersonalKind,
} from "./PersonalSectionStudio";
import {
  FaithEnglishPage,
  faithPages,
  type FaithPageId,
} from "./FaithEnglishPage";
import { FaithLiveReaders } from "./FaithLiveReaders";
import { FaithPrayerDashboard } from "./FaithPrayerDashboard";
import { RosaryCompanion } from "./RosaryCompanion";
import { DivineMercyChaplet } from "./DivineMercyChaplet";
import {
  SettingsStudio,
  readNavigationPrefs,
  type SettingsKind,
} from "./SettingsStudio";
import { FloatingNavigation } from "./FloatingNavigation";
import { TaskManager } from "./TaskManager";
import { PersonalNotebook } from "./PersonalNotebook";
import { PersonalAgenda } from "./PersonalAgenda";
import { MealPlanner } from "./MealPlanner";
import { ExercisePlanner } from "./ExercisePlanner";
import { PrayerIntentions } from "./PrayerIntentions";
import { SpiritualHome } from "./SpiritualHome";
import { HouseholdChores } from "./HouseholdChores";
import { GroceryList } from "./GroceryList";
import { RecipeBook } from "./RecipeBook";
import { LivingPage } from "./LivingPage";
import { livingById } from "./LivingSectionCatalog";
import { blueprintSections } from "./navigationBlueprint";
import { SectionDirectory } from "./SectionDirectory";
import { applyTheme, initialTheme, type ThemeId } from "./theme";
import "./style.css";
import "./themes.css";
import "./design-system.css";
import "./dashboard.css";
import "./bento.css";
import "./floating-navigation.css";
import "./dashboard-jump.css";
import "./calm-pages.css";
function App({ user }: { user: User }) {
  const [page, setPage] = useState("home"),
    [theme, setTheme] = useState<ThemeId>(() => initialTheme(user.uid)),
    [navPrefs, setNavPrefs] = useState(() => readNavigationPrefs(user.uid));
  useEffect(() => {
    setTheme(initialTheme(user.uid));
  }, [user.uid]);
  useEffect(() => applyTheme(theme, user.uid), [theme, user.uid]);
  useEffect(() => {
    const update = () => setNavPrefs(readNavigationPrefs(user.uid));
    update();
    window.addEventListener("mom-life-navigation-change", update);
    return () =>
      window.removeEventListener("mom-life-navigation-change", update);
  }, [user.uid]);
  const available = visibleModules();
  const selected = canAccessModule(page)
    ? available.find((m) => m.id === page)
    : undefined;
  const orderedSections = navPrefs.order
    .map((id) => blueprintSections.find((s) => s.id === id))
    .filter((s): s is (typeof blueprintSections)[number] => Boolean(s));
  const items = [
    { id: "home", label: "Today" },
    ...available.map((m) => ({ id: m.id, label: m.name })),
    ...(import.meta.env.DEV
      ? orderedSections.map((s) => ({
          id: "section-" + s.id,
          label:
            (navPrefs.favorites.includes(s.id) ? "★ " : "") +
            s.title +
            " · Pages",
        }))
      : []),
  ];
  let content: React.ReactNode;
  if (import.meta.env.DEV && page.startsWith("section-"))
    content = (
      <SectionDirectory
        key={page}
        sectionId={page.slice(8)}
        onNavigate={setPage}
      />
    );
  else if (import.meta.env.DEV && page === "faith-prayer-dashboard")
    content = (
      <FaithPrayerDashboard
        key={`${user.uid}:prayer-dashboard`}
        user={user}
        onNavigate={setPage}
      />
    );
  else if (import.meta.env.DEV && page === "faith-daily-mass-readings")
    content = <FaithLiveReaders key={page} kind="readings" />;
  else if (import.meta.env.DEV && page === "faith-liturgy-of-the-hours")
    content = <FaithLiveReaders key={page} kind="hours" />;
  else if (import.meta.env.DEV && page === "faith-rosary-companion")
    content = <RosaryCompanion key={`${user.uid}:rosary`} user={user} />;
  else if (import.meta.env.DEV && page === "faith-divine-mercy-chaplet")
    content = <DivineMercyChaplet key={`${user.uid}:mercy`} user={user} />;
  else if (
    import.meta.env.DEV &&
    page.startsWith("faith-") &&
    page.slice(6) in faithPages
  )
    content = (
      <FaithEnglishPage
        key={`${user.uid}:${page}`}
        user={user}
        page={page.slice(6) as FaithPageId}
        onNavigate={setPage}
      />
    );
  else if (import.meta.env.DEV && page === "master-calendar")
    content = (
      <MasterCalendar
        key={`${user.uid}:calendar`}
        user={user}
        onNavigate={setPage}
      />
    );
  else if (import.meta.env.DEV && page === "meal-dashboard")
    content = (
      <KitchenDashboard
        key={`${user.uid}:kitchen`}
        user={user}
        onNavigate={setPage}
      />
    );
  else if (import.meta.env.DEV && page === "home-dashboard")
    content = (
      <HomeDashboard
        key={`${user.uid}:home-dashboard`}
        user={user}
        onNavigate={setPage}
      />
    );
  else if (import.meta.env.DEV && page === "wellness-dashboard")
    content = (
      <WellnessDashboard
        key={`${user.uid}:wellness-dashboard`}
        user={user}
        onNavigate={setPage}
      />
    );
  else if (import.meta.env.DEV && page === "family-family-hub")
    content = (
      <FamilyDashboard
        key={`${user.uid}:family-hub`}
        user={user}
        onNavigate={setPage}
      />
    );
  else if (import.meta.env.DEV && page === "family-family-meetings")
    content = (
      <FamilyMeetingBoard
        key={`${user.uid}:family-meetings`}
        user={user}
        onNavigate={setPage}
      />
    );
  else if (import.meta.env.DEV && page === "personal-personal-dashboard")
    content = (
      <PersonalDashboard
        key={`${user.uid}:personal-dashboard`}
        user={user}
        onNavigate={setPage}
      />
    );
  else if (import.meta.env.DEV && page === "personal-travel-dashboard")
    content = (
      <TravelDashboard
        key={`${user.uid}:travel-dashboard`}
        user={user}
        onNavigate={setPage}
      />
    );
  else if (import.meta.env.DEV && page === "personal-packing-lists")
    content = <PackingChecklist key={`${user.uid}:packing`} user={user} />;
  else if (import.meta.env.DEV && page === "personal-reading-tracker")
    content = <ReadingShelf key={`${user.uid}:reading`} user={user} />;
  else if (import.meta.env.DEV && page === "personal-personal-learning")
    content = <PersonalLearning key={`${user.uid}:learning`} user={user} />;
  else if (import.meta.env.DEV && page === "planning-habits")
    content = <HabitCheckins key={`${user.uid}:habits`} user={user} />;
  else if (import.meta.env.DEV && page === "planning-routines")
    content = <RoutineLoop key={`${user.uid}:routines`} user={user} />;
  else if (
    import.meta.env.DEV &&
    page.startsWith("settings-") &&
    ["rule-based-automations", "settings", "navigation-customization"].includes(
      page.slice(9),
    )
  )
    content = (
      <SettingsStudio
        key={`${user.uid}:${page}`}
        user={user}
        kind={page.slice(9) as SettingsKind}
        theme={theme}
        onTheme={setTheme}
      />
    );
  else if (import.meta.env.DEV && page === "tomorrow-dashboard")
    content = (
      <DayOutlook key={`${user.uid}:tomorrow`} user={user} kind="tomorrow" />
    );
  else if (import.meta.env.DEV && page === "daily-briefing")
    content = (
      <DayOutlook key={`${user.uid}:briefing`} user={user} kind="briefing" />
    );
  else if (
    import.meta.env.DEV &&
    ["planning-projects", "planning-goals"].includes(page)
  )
    content = (
      <PlanningStudio
        key={`${user.uid}:${page}`}
        user={user}
        kind={page.slice(9) as PlanningKind}
        onNavigate={setPage}
      />
    );
  else if (
    import.meta.env.DEV &&
    page.startsWith("family-") &&
    page.slice(7) in familySpecs
  )
    content = (
      <FamilyStudio
        key={`${user.uid}:${page}`}
        user={user}
        kind={page.slice(7) as FamilyKind}
        onNavigate={setPage}
      />
    );
  else if (
    import.meta.env.DEV &&
    page.startsWith("personal-") &&
    page.slice(9) in personalSpecs
  )
    content = (
      <PersonalSectionStudio
        key={`${user.uid}:${page}`}
        user={user}
        kind={page.slice(9) as PersonalKind}
      />
    );
  else if (import.meta.env.DEV && page === "weekly-meal-planner")
    content = <MealPlanner key={`${user.uid}:${page}`} user={user} />;
  else if (import.meta.env.DEV && page === "recipe-book")
    content = <RecipeBook key={`${user.uid}:${page}`} user={user} />;
  else if (import.meta.env.DEV && page === "grocery-list")
    content = <GroceryList key={`${user.uid}:${page}`} user={user} />;
  else if (import.meta.env.DEV && page === "exercise-planner")
    content = <ExercisePlanner key={`${user.uid}:${page}`} user={user} />;
  else if (import.meta.env.DEV && livingById[page])
    content = <LivingPage key={`${user.uid}:${page}`} user={user} id={page} />;
  else if (import.meta.env.DEV && page === "spiritual-home")
    content = <SpiritualHome key={`${user.uid}:spiritual-home`} user={user} />;
  else if (import.meta.env.DEV && page === "prayer-intentions")
    content = (
      <PrayerIntentions key={`${user.uid}:prayer-intentions`} user={user} />
    );
  else if (import.meta.env.DEV && page === "household-chores")
    content = (
      <HouseholdChores key={`${user.uid}:household-chores`} user={user} />
    );
  else if (selected?.id === "tasks")
    content = <TaskManager key={`${user.uid}:tasks`} user={user} />;
  else if (selected?.id === "notes")
    content = <PersonalNotebook key={`${user.uid}:notes`} user={user} />;
  else if (selected?.id === "events")
    content = <PersonalAgenda key={`${user.uid}:events`} user={user} />;
  else if (selected)
    content = (
      <RecordsPage
        key={`${user.uid}:${selected.id}`}
        user={user}
        module={selected}
      />
    );
  else
    content = (
      <TodayDashboard
        user={user}
        onNavigate={import.meta.env.DEV ? setPage : undefined}
      />
    );
  return (
    <>
      <FloatingNavigation items={items} active={page} onNavigate={setPage} />
      <div className="app-frame">
        <header className="app-header">
          <div>
            <strong>Mom Life Manager</strong>
            <p>Private personal workspace</p>
          </div>
          <button
            type="button"
            className="theme-switch"
            onClick={() =>
              setTheme((t) =>
                t === "lavender-mist" ? "obsidian-lavender" : "lavender-mist",
              )
            }
          >
            {theme === "lavender-mist" ? "Dark mode" : "Light mode"}
          </button>
        </header>
        <main id="main-content" tabIndex={-1}>
          {content}
          <footer>
            Pre-release foundation. Do not enter real or sensitive information.
          </footer>
        </main>
      </div>
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <a className="skip-link" href="#main-content">
      Skip to main content
    </a>
    <ConnectionNotice />
    <AuthGate>{(user) => <App key={user.uid} user={user} />}</AuthGate>
  </React.StrictMode>,
);
