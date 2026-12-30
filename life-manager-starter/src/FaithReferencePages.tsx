import { useEffect, useState } from 'react';
import { LiturgicalMonthView } from './LiturgicalMonthView';

export type FaithReferenceId = 'daily-mass-readings' | 'liturgy-of-the-hours' | 'liturgical-calendar';
type Reading = { date?: string; season?: string; readings?: { firstReading?: string; psalm?: string; secondReading?: string; gospel?: string } };
const today = () => { const d = new Date(); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); };
const valid = (s: string) => { if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false; const d = new Date(s + 'T12:00:00'); return !Number.isNaN(d.getTime()) && [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-') === s; };
const offsetDate = (s: string, days: number) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + days); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); };
const hourDescriptions: Record<string, string> = {
  'Office of Readings': 'A longer time for Scripture and spiritual reading, prayed at a suitable time.',
  'Morning Prayer': 'Begin the day with praise and thanksgiving.',
  'Daytime Prayer': 'Pause during the day to turn toward God.',
  'Evening Prayer': 'Give thanks and reflect as the day draws to a close.',
  'Night Prayer': 'Entrust the night to God before rest.',
};

export function FaithReferencePage({ kind }: { kind: FaithReferenceId }) {
  const [date, setDate] = useState(today());
  const [reading, setReading] = useState<Reading | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hour, setHour] = useState('Morning Prayer');
  useEffect(() => {
    if (kind !== 'daily-mass-readings' || !valid(date)) return;
    const controller = new AbortController();
    setLoading(true); setError(''); setReading(null);
    const [year, month, day] = date.split('-');
    const endpoint = 'https://<scrubbed-url-domain>/catholic-readings-api/readings/' + year + '/' + month + '-' + day + '.json';
    fetch(endpoint, { signal: controller.signal })
      .then(response => { if (!response.ok) throw new Error('Readings unavailable'); return response.json(); })
      .then((data: Reading) => { if (data.date !== date || !data.readings) throw new Error('Unexpected readings data'); if (!controller.signal.aborted) setReading(data); })
      .catch(() => { if (!controller.signal.aborted) setError('Readings metadata is unavailable for this date. Use the official USCCB link.'); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [kind, date]);
  const usccb = valid(date) ? 'https://<scrubbed-url-domain>/bible/readings/' + date.slice(5, 7) + date.slice(8, 10) + date.slice(2, 4) + '.cfm' : 'https://<scrubbed-url-domain>/daily-bible-reading';
  if (kind === 'daily-mass-readings') return <section aria-labelledby="mass-title">
    <h1 id="mass-title">Daily Mass Readings</h1>
    <p>Choose a date to see Scripture references. Read the full official text at the USCCB.</p>
    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
      <button type="button" disabled={!valid(date)} onClick={() => setDate(offsetDate(date, -1))}>Previous day</button>
      <label>Date <input type="date" value={date} onChange={event => setDate(event.target.value)} /></label>
      <button type="button" disabled={!valid(date)} onClick={() => setDate(offsetDate(date, 1))}>Next day</button>
      <button type="button" onClick={() => setDate(today())}>Today</button>
    </div>
    <p className="warning">Third-party citations are not authoritative. Compare against the USCCB, especially on transferred feasts.</p>
    {!valid(date) ? <p role="alert">Choose a valid date.</p> : loading ? <p role="status">Loading references...</p> : error ? <p role="alert">{error}</p> : reading ? <div className="panel">
      <h2>{reading.date}</h2>{reading.season && <p>Season: {reading.season}</p>}
      {(['firstReading', 'psalm', 'secondReading', 'gospel'] as const).map(key => reading.readings?.[key] ? <p key={key}><strong>{key === 'firstReading' ? 'First Reading' : key === 'secondReading' ? 'Second Reading' : key === 'psalm' ? 'Psalm' : 'Gospel'}:</strong> {reading.readings[key]}</p> : null)}
    </div> : null}
    <p><a href={usccb} target="_blank" rel="noopener noreferrer">Read official Mass readings (USCCB)</a></p>
    <p>Metadata source: cpbjr/catholic-readings-api. No Scripture text is copied into the app.</p>
  </section>;
  if (kind === 'liturgy-of-the-hours') return <section aria-labelledby="hours-title">
    <h1 id="hours-title">Liturgy of the Hours</h1>
    <p>Choose a prayer hour and date, then consult the complete proper texts from a trusted resource.</p>
    <div style={{ display: 'flex', gap: '.75rem', flexWrap: 'wrap' }}><label>Prayer date <input type="date" value={date} onChange={event => setDate(event.target.value)} /></label><button type="button" onClick={() => setDate(today())}>Today</button></div>
    <label>Prayer hour <select value={hour} onChange={event => setHour(event.target.value)}>{Object.keys(hourDescriptions).map(value => <option key={value}>{value}</option>)}</select></label>
    <div className="panel"><h2>{hour}</h2><p>{hourDescriptions[hour]}</p><p>{valid(date) ? 'Selected date: ' + date : 'Choose a valid date.'}</p><p>Complete proper prayer texts are not yet generated inside the app. Select the corresponding date and hour in the linked resource.</p><p><a href="https://<scrubbed-url-domain>/m/breviario.php" target="_blank" rel="noopener noreferrer">Open iBreviary</a></p></div>
  </section>;
  return <section aria-labelledby="litcal-title">
    <h1 id="litcal-title">Liturgical Calendar</h1>
    <p>Browse United States Catholic observances, seasons, and liturgical colors generated with romcal. Local diocesan calendars may differ.</p>
    <LiturgicalMonthView onSelect={setDate} />
    <p><a href={usccb} target="_blank" rel="noopener noreferrer">Read official Mass readings for {date}</a></p>
    <p><a href="https://<scrubbed-url-domain>/romcal/romcal" target="_blank" rel="noopener noreferrer">About the romcal calendar engine</a></p>
  </section>;
}
