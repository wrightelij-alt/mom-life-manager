import { useState } from 'react';

export type PrayerSection = { title: string; text: string };
export type PrayerOption = { id: string; title: string; sections: PrayerSection[] };

/** Present structured prayer content as plain text. Never inject source HTML. */
export function HoursPrayerReader({ date, hour, language, options }: { date: string; hour: string; language: string; options: PrayerOption[] }) {
  const [chosen, setChosen] = useState(0);
  const active = options[chosen] ?? options[0];
  return <section aria-label="Prayer reader" className="panel">
    <header><h2>{hour}</h2><p>{date} · Language: {language}</p></header>
    {options.length > 1 && <label>Celebration or prayer option <select value={String(chosen < options.length ? chosen : 0)} onChange={event => setChosen(Number(event.target.value))}>{options.map((option, index) => <option key={index} value={index}>{option.title}</option>)}</select></label>}
    {!active ? <p role="status">No prayer text is available for this selection.</p> : <div>
      <h3>{active.title}</h3>
      {active.sections.map((section, index) => <article key={section.title + index} style={{ marginBlock: '1.25rem' }}><h4>{section.title}</h4><p style={{ whiteSpace: 'pre-wrap', lineHeight: 1.7 }}>{section.text}</p></article>)}
    </div>}
  </section>;
}
