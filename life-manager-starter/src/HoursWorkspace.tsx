import { useState } from 'react';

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
  const current = hours.find(item => item.id === selected) ?? hours[1];
  return <section aria-labelledby="hours-title">
    <h1 id="hours-title">Liturgy of the Hours</h1>
    <p>Choose the time of prayer that fits your day. Full proper texts are not yet generated inside Mom Life Manager.</p>
    <div className="panel" style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
      <label>Prayer date <input type="date" value={date} onChange={event => setDate(event.target.value)} /></label>
      <button type="button" onClick={() => setDate(iso(new Date()))}>Today</button>
    </div>
    <h2>Choose a prayer hour</h2>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))', gap: '0.75rem' }}>
      {hours.map(item => <button type="button" key={item.id} aria-pressed={selected === item.id} onClick={() => setSelected(item.id)} className="panel" style={{ textAlign: 'left', border: selected === item.id ? '2px solid currentColor' : undefined }}><strong>{item.id}</strong><span style={{ display: 'block', marginTop: '0.3rem' }}>{item.time}</span></button>)}
    </div>
    <div className="panel" aria-live="polite"><h2>{current.id}</h2><p>{current.detail}</p><p>{valid(date) ? 'Selected date: ' + date : 'Choose a valid date.'}</p><p>For the complete prayer, open the trusted resource and choose the same date and hour. Midmorning, Midday and Midafternoon correspond to the three options for Daytime Prayer.</p><a href="https://<scrubbed-url-domain>/m/breviario.php" target="_blank" rel="noopener noreferrer">Open complete Liturgy of the Hours in iBreviary</a></div>
  </section>;
}
