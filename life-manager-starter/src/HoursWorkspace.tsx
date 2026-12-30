import { useEffect, useState } from 'react';
import { HoursPrayerReader, type PrayerOption } from './HoursPrayerReader';
import { loadHoursPrayer } from './hoursPrayerLoader';
import './hours-experience.css';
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
  return <section className="hours-experience" aria-labelledby="hours-title">
    <header><p className="faith-eyebrow">Prayer throughout the day</p><h1 id="hours-title">Liturgy of the Hours</h1><p>Follow the rhythm of the Church's prayer. Choose a date and hour to read available Spanish prayer texts.</p></header>
    <div className="hours-arc"><div className="hours-date"><label>Prayer date <input type="date" value={date} onChange={event => setDate(event.target.value)} /></label><button type="button" onClick={() => setDate(iso(new Date()))}>Return to today</button></div><div className="hours-selector" role="group" aria-label="Choose a prayer hour">{hours.map((item,index)=><button type="button" key={item.id} aria-pressed={selected === item.id} onClick={() => setSelected(item.id)}><span className="hours-orbit" aria-hidden="true">{index===0?'✦':index===6?'☾':index+1}</span><strong>{item.id}</strong><small>{item.time}</small></button>)}</div><div className="hours-focus"><p className="faith-eyebrow">Selected prayer</p><h2>{current.id}</h2><p>{current.detail}</p><p>{valid(date) ? 'For ' + date : 'Choose a valid date.'}</p></div></div>
    <div className="hours-reader">{loading && <p role="status">Loading prayer text…</p>}{error && <p role="alert">{error}</p>}{!loading && !error && options.length > 0 && <HoursPrayerReader key={date + selected} date={date} hour={selected} language="Spanish" options={options} />}
    <p>Complete English-language texts are not included in this source. Choose the same date and hour in iBreviary; the three daytime options correspond to Daytime Prayer.</p><a href="https://<scrubbed-url-domain>/m2/breviario.php?lingua=en" target="_blank" rel="noopener noreferrer">Open iBreviary ↗</a></div>
  </section>;
}
