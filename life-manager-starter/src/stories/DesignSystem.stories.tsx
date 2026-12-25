import { useEffect, useState } from 'react';
import preview from '../../.storybook/preview';
import { FloatingNavigation } from '../FloatingNavigation';
import { applyTheme, type ThemeId } from '../theme';
import { BentoCard, Button, StateMessage } from '../ui';

function DesignSystemShowcase() {
  const [theme, setTheme] = useState<ThemeId>('lavender-mist');
  const [active, setActive] = useState('today');

  useEffect(() => applyTheme(theme), [theme]);

  return (
    <>
      <FloatingNavigation
        items={[
          { id: 'today', label: 'Today' },
          { id: 'tasks', label: 'Tasks' },
        ]}
        active={active}
        onNavigate={setActive}
      />
      <div className="app-frame design-showcase">
        <header className="app-header">
          <div>
            <strong>Mom Life Manager</strong>
            <p>Private personal workspace</p>
          </div>
          <Button
            className="theme-switch"
            aria-label={theme === 'lavender-mist' ? 'Switch to dark mode' : 'Switch to light mode'}
            onClick={() => setTheme(current => current === 'lavender-mist' ? 'obsidian-lavender' : 'lavender-mist')}
          >
            {theme === 'lavender-mist' ? 'Dark mode' : 'Light mode'}
          </Button>
        </header>

        <main>
          <section aria-labelledby="showcase-title">
            <header className="page-heading">
              <div>
                <p className="eyebrow">Design system preview</p>
                <h2 id="showcase-title">Today</h2>
                <p>Example dashboard content for component review.</p>
              </div>
              <Button variant="quiet">View tasks</Button>
            </header>

            <div className="dashboard-grid">
              <BentoCard title="Today's tasks" eyebrow="Focus" featured>
                <p className="dashboard-card__metric">2<span>example tasks</span></p>
                <ul>
                  <li>Review today's priorities</li>
                  <li>Plan one next step</li>
                </ul>
              </BentoCard>
              <BentoCard title="Top priorities" eyebrow="Keep in view">
                <StateMessage kind="empty" title="No priority selected">
                  A quiet state that leaves room for what matters.
                </StateMessage>
              </BentoCard>
              <BentoCard title="Task progress" eyebrow="Personal">
                <p>Progress is summarized without adding another chart.</p>
                <Button variant="secondary" size="small">Review tasks</Button>
              </BentoCard>
              <BentoCard title="Next steps" eyebrow="Small and clear" wide>
                <ul>
                  <li>Keep the main action easy to find</li>
                  <li>Use one consistent card rhythm</li>
                </ul>
              </BentoCard>
            </div>
          </section>

          <section className="showcase-section" aria-labelledby="controls-title">
            <header className="section-heading">
              <p className="eyebrow">Reusable patterns</p>
              <h2 id="controls-title">Controls and states</h2>
            </header>
            <div className="showcase-state-grid">
              <StateMessage kind="loading" title="Loading tasks">
                Your personal list is being prepared.
              </StateMessage>
              <StateMessage kind="empty" title="No tasks yet">
                Add a task when you are ready.
              </StateMessage>
              <StateMessage kind="error" title="Couldn't save">
                Your entry is still here. Check your connection and try again.
              </StateMessage>
            </div>
            <form className="panel showcase-form" onSubmit={event => event.preventDefault()}>
              <h3>Task form</h3>
              <label>
                Task title
                <input aria-label="Task title" placeholder="Add a personal task" />
              </label>
              <label>
                Due date
                <input aria-label="Due date" type="date" />
              </label>
              <div className="showcase-form__actions">
                <Button variant="primary" type="submit">Save task</Button>
                <Button variant="secondary">Cancel</Button>
                <Button variant="quiet">More options</Button>
              </div>
            </form>
          </section>
        </main>
      </div>
    </>
  );
}

const meta = preview.meta({
  title: 'Design System/Overview',
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
});

export const Dashboard = meta.story({
  render: () => <DesignSystemShowcase />,
});
