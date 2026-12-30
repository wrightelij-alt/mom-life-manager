import { useState } from 'react';

export type PrayerSection = { title: string; text: string };
export type PrayerOption = { id: string; title: string; sections: PrayerSection[] };

/** Present verified prayer content as plain text. Never inject source HTML. */
export function HoursPrayerReader({ date, hour, language, options }: { date: string; hour: string; language: string; options: PrayerOption[] }) {
  const [chosen, setChosen] = useState('');
  const active = options.find(option => option.id === chosen) ?? options[0];
  return <section aria-label="Prayer reader" className="panel">
    <header><h2>{hour}</h2><p>{date} · Language: {language}</p></header>
    {options.length > 1 && <label>Celebration or prayer option <select value={active?.id ?? ''} onChange={event => setChosen(event.target.value)}>{options.map(option => <option key={option.id} value={option.id}>{option.title}</option>)}</select></label>}
    {!active ? <p role="status">No verified prayer text is available for this selection.</p> : <div>
      <h3>{active.title}</h3>
      {active.sections.map((section, index) => <article key={section.title + index} style={{ marginBlock: '1.25rem' }}><h4>{section.title}</h4><p style={{ whiteSpace: 'pre-wrap', lineHeight: 1.7 }}>{section.text}</p></article>)}
    </div>}
  </section>;
}
