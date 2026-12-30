import { useEffect, useState } from 'react';
import { HoursPrayerReader, type PrayerOption } from './HoursPrayerReader';
import { loadHoursPrayer } from './hoursPrayerLoader';

const hours = [
  { id: 'Office of Readings', time: 'Any time', detail: 'A longer time for Scripture and spiritual reading.' },
  { id: 'Morning Prayer', time: 'Morning', detail: 'Begin the day with praise and thanksgiving.' },
  { id: 'Midmorning Prayer', time: 'Midmorning', detail: 'Pause in the morning for a short hour of prayer.' },
  { id: 'Midday Prayer', time: 'Midday', detail: 'Pause at the center of the day.' },
  { id: 'Midafternoon Prayer', time: 'Afternoon', detail: 'Return to prayer later in the day.' },
  { id: 'Evening Prayer', time: 'Evening', detail: 'Give thanks as the day draws to a close.' },
  { id: 'Night Prayer', time: 'Before rest', detail: 'Entrust the night to God.' },
] as const;
const iso = (date: Date) => [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
const valid = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && iso(new Date(value + 'T12:00:00')) === value;

export function HoursWorkspace() {
  const [date, setDate] = useState(() => iso(new Date()));
  const [selected, setSelected] = useState<string>('Morning Prayer');
  const [options, setOptions] = useState<PrayerOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const current = hours.find(item => item.id === selected) ?? hours[1];
  useEffect(() => {
    let cancelled = false;
    setOptions([]);
    if (!valid(date)) { setLoading(false); setError('Choose a valid date.'); return () => { cancelled = true; }; }
    setLoading(true); setError('');
    loadHoursPrayer(date, selected).then(result => { if (!cancelled) setOptions(result); }).catch((reason: unknown) => { if (!cancelled) setError(reason instanceof Error ? reason.message : 'Prayer content is unavailable.'); }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [date, selected]);
  return <section aria-labelledby="hours-title">
    <h1 id="hours-title">Liturgy of the Hours</h1>
    <p>Choose a date and hour to read available prayer texts in Spanish. English daily texts are not included in this source.</p>
    <div className="panel" style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
      <label>Prayer date <input type="date" value={date} onChange={event => setDate(event.target.value)} /></label>
      <button type="button" onClick={() => setDate(iso(new Date()))}>Today</button>
    </div>
    <h2>Choose a prayer hour</h2>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))', gap: '0.75rem' }}>
      {hours.map(item => <button type="button" key={item.id} aria-pressed={selected === item.id} onClick={() => setSelected(item.id)} className="panel" style={{ textAlign: 'left', border: selected === item.id ? '2px solid currentColor' : undefined }}><strong>{item.id}</strong><span style={{ display: 'block', marginTop: '0.3rem' }}>{item.time}</span></button>)}
    </div>
    <div className="panel"><h2>{current.id}</h2><p>{current.detail}</p><p>{valid(date) ? 'Selected date: ' + date : 'Choose a valid date.'}</p>
      {loading && <p role="status">Loading prayer text…</p>}
      {error && <p role="alert">{error}</p>}
      {!loading && !error && options.length > 0 && <HoursPrayerReader key={date + selected} date={date} hour={selected} language="Spanish" options={options} />}
      <p>For complete English-language prayer texts, choose the same date and hour in iBreviary. The three daytime options correspond to Daytime Prayer.</p>
      <a href="https://<scrubbed-url-domain>/m2/breviario.php?lingua=en" target="_blank" rel="noopener noreferrer">Open iBreviary</a>
    </div>
  </section>;
}
