import { useState } from 'react';
import { blueprintSections } from './navigationBlueprint';
import { blueprintRoute } from './blueprintRoutes';
import { isPageReleased } from './release';
import './section-directory.css';

export { blueprintRoute } from './blueprintRoutes';

function ArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12h14m-6-6 6 6-6 6" />
    </svg>
  );
}

export function SectionDirectory({
  sectionId,
  onNavigate,
}: {
  sectionId: string;
  onNavigate: (id: string) => void;
}) {
  const section = blueprintSections.find((s) => s.id === sectionId);
  const [query, setQuery] = useState('');
  if (!section) return <p role="alert">Section unavailable.</p>;
  const pages = section.pages.filter((name) =>
    name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()),
  );
  const openable = (name: string) => {
    const route = blueprintRoute(name);
    return route !== undefined && isPageReleased(route);
  };
  const available = section.pages.filter(openable).length;
  return (
    <section
      className="section-directory"
      aria-label={`${section.title} pages`}
    >
      <header>
        <p className="eyebrow">Your workspace</p>
        <h1>{section.title}</h1>
        <p>
          Find the page you need. Existing tools and saved content remain in
          their original pages.
        </p>
        <p className="section-directory-summary">
          {available} available pages · {section.pages.length} approved pages
        </p>
      </header>
      <label>
        Find a page
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search ${section.title}`}
        />
      </label>
      <div className="section-directory-list">
        {pages.map((name) => {
          const route = blueprintRoute(name);
          const open = openable(name);
          return (
            <article key={name}>
              <div>
                <h2>{name}</h2>
                <small>
                  {open
                    ? 'Available'
                    : route
                      ? 'Not released yet'
                      : 'Approved · not yet implemented'}
                </small>
              </div>
              {open ? (
                <button type="button" onClick={() => onNavigate(route!)}>
                  Open page <ArrowIcon />
                </button>
              ) : (
                <span className="section-directory-pending">Coming later</span>
              )}
            </article>
          );
        })}
      </div>
      {!pages.length && (
        <p role="status">No matching pages. Try a different search.</p>
      )}
    </section>
  );
}
