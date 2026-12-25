import { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { db } from './firebase';
import { createRecordsRepository, type StoredRecord } from './recordsRepository';
import { BentoCard, Button, StateMessage } from './ui';

function todayKey(): string {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function completed(item: StoredRecord): boolean {
  return item.values.completed === 'true';
}

export function TodayDashboard({ user }: { user: User }) {
  const [records, setRecords] = useState<StoredRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    if (!db) {
      setError('Database is not configured.');
      setLoading(false);
      return;
    }
    try {
      const result = await createRecordsRepository(db, user.uid).list();
      setRecords(result.filter(item => item.workspaceId === 'personal' && item.values && typeof item.values === 'object'));
    } catch {
      setRecords([]);
      setError('Dashboard data could not be loaded. Check your connection and permissions.');
    } finally {
      setLoading(false);
    }
  }, [user.uid]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const day = todayKey();
  const tasks = records.filter(record => record.moduleId === 'tasks');
  const due = tasks.filter(record => record.values.dueDate === day);
  const open = due.filter(record => !completed(record));
  const priority = tasks.filter(record => record.values.priority === 'high' && !completed(record)).slice(0, 5);
  const done = tasks.filter(completed).length;
  const percent = tasks.length ? Math.round((done / tasks.length) * 100) : null;
  const meals = records.filter(record => record.moduleId === 'meals' && record.values.dueDate === day);
  const chores = records.filter(record => record.moduleId === 'household' && record.values.dueDate === day);
  const exercise = records.filter(record => record.moduleId === 'exercise' && record.values.dueDate === day);
  const intentions = records.filter(record => record.moduleId === 'prayers').length;

  return (
    <section className="today-dashboard" aria-labelledby="today-title">
      <header className="page-heading">
        <div>
          <p className="eyebrow">Personal workspace</p>
          <h1 id="today-title">Today</h1>
          <p>
            <time dateTime={day}>
              {new Intl.DateTimeFormat(undefined, {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              }).format(new Date())}
            </time>
          </p>
        </div>
        <Button className="page-heading__action" variant="quiet" onClick={() => void refresh()} disabled={loading}>
          Refresh dashboard
        </Button>
      </header>

      {loading ? (
        <StateMessage kind="loading" title="Getting things ready">
          Loading your day...
        </StateMessage>
      ) : error ? (
        <StateMessage kind="error" title="Your dashboard is unavailable">
          {error}
        </StateMessage>
      ) : (
        <div className="dashboard-grid">
          <BentoCard title="Today's tasks" eyebrow="Focus" featured>
            {open.length ? (
              <>
                <p className="dashboard-card__metric">
                  {open.length}
                  <span>open due today</span>
                </p>
                <ul>
                  {open.map(task => <li key={task.id}>{task.values.title}</li>)}
                </ul>
              </>
            ) : (
              <StateMessage kind="empty" title="Nothing due today">
                No open tasks are due today.
              </StateMessage>
            )}
            <p>{percent === null ? 'No tasks to measure yet.' : `${percent}% of all recorded tasks marked complete.`}</p>
          </BentoCard>

          <BentoCard title="Top priorities" eyebrow="Keep in view">
            {priority.length ? (
              <ul>
                {priority.map(task => <li key={task.id}>{task.values.title}</li>)}
              </ul>
            ) : (
              <StateMessage kind="empty" title="No high-priority tasks">
                High-priority tasks will appear here.
              </StateMessage>
            )}
          </BentoCard>

          <BentoCard title="Dinner and meals" eyebrow="Today">
            {meals.length ? (
              <ul>
                {meals.map(meal => <li key={meal.id}>{meal.values.slot || 'Meal'}: {meal.values.title}</li>)}
              </ul>
            ) : (
              <StateMessage kind="empty" title="No meal plan yet">
                No meal plan is recorded for today.
              </StateMessage>
            )}
          </BentoCard>

          <BentoCard title="Daily chores" eyebrow="Home" wide>
            {chores.length ? (
              <ul>
                {chores.map(chore => <li key={chore.id}>{chore.values.title}</li>)}
              </ul>
            ) : (
              <StateMessage kind="empty" title="A little breathing room">
                No chores are scheduled today.
              </StateMessage>
            )}
          </BentoCard>

          <BentoCard title="Movement" eyebrow="Wellbeing">
            {exercise.length ? (
              <ul>
                {exercise.map(item => <li key={item.id}>{item.values.title} · {item.values.minutes || '?'} minutes</li>)}
              </ul>
            ) : (
              <StateMessage kind="empty" title="No exercise scheduled">
                Your movement plan will show here.
              </StateMessage>
            )}
          </BentoCard>

          <BentoCard title="Prayer" eyebrow="Private">
            <p>
              {intentions === 0
                ? 'No private intentions recorded.'
                : `${intentions} private intention${intentions === 1 ? '' : 's'} saved.`}
            </p>
            <p>Intention details are not shown on the dashboard.</p>
          </BentoCard>

          <BentoCard title="Calendar, weather and Mass readings" eyebrow="Not connected">
            <StateMessage kind="empty" title="External information is unavailable">
              No calendar events, forecasts or readings are being invented.
            </StateMessage>
          </BentoCard>
        </div>
      )}

      <p className="warning">
        Pre-release dashboard. Only personal, owner-scoped records are displayed. External integrations and automatic
        reminders are not active.
      </p>
    </section>
  );
}
