import { useEffect, useMemo, useState } from 'react';
import { loadLiturgicalYear, type LiturgicalYear } from './romcalCalendar';

const iso = (d: Date) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
const label = (value: string) => value.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c: string) => c.toUpperCase());
const colors: Record<string, string> = { WHITE: '#fff9ec', RED: '#d24c59', GREEN: '#367b54', VIOLET: '#8961a5', PURPLE: '#8961a5', ROSE: '#dd89ac', GOLD: '#c9a348', BLACK: '#42404a' };

export function LiturgicalMonthView({ onSelect }: { onSelect?: (date: string) => void }) {
  const [selected, setSelected] = useState(() => iso(new Date()));
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [yearData, setYearData] = useState<LiturgicalYear>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    setLoading(true); setError(''); setYearData({});
    loadLiturgicalYear(month.getFullYear()).then(data => { if (active) setYearData(data); }).catch(() => { if (active) setError('Unable to load liturgical observances. Try another month or refresh.'); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [month.getFullYear()]);
  const cells = useMemo(() => {
    const firstWeekday = month.getDay();
    const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    return [...Array(firstWeekday).fill(null), ...Array.from({ length: count }, (_, i) => i + 1)] as (number | null)[];
  }, [month]);
  const move = (delta: number) => setMonth(current => new Date(current.getFullYear(), current.getMonth() + delta, 1));
  const selectDate = (date: Date) => {
    const value = iso(date);
    setMonth(new Date(date.getFullYear(), date.getMonth(), 1));
    setSelected(value);
    onSelect?.(value);
  };
  const handleDateKey = (event: React.KeyboardEvent<HTMLButtonElement>, day: number) => {
    const step: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (!(event.key in step) && event.key !== 'Home' && event.key !== 'End') return;
    event.preventDefault();
    const target = new Date(month.getFullYear(), month.getMonth(), day);
    if (event.key === 'Home') target.setDate(day - target.getDay());
    else if (event.key === 'End') target.setDate(day + 6 - target.getDay());
    else target.setDate(day + step[event.key]);
    selectDate(target);
    requestAnimationFrame(() => document.getElementById('litcal-' + iso(target))?.focus());
  };
  return <section aria-label="Explore Catholic liturgical calendar" className="panel">
    <header style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
      <button type="button" aria-label="Previous month" onClick={() => move(-1)}>Previous</button>
      <h2 style={{ margin: 0 }}>{month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h2>
      <button type="button" aria-label="Next month" onClick={() => move(1)}>Next</button>
      <button type="button" onClick={() => selectDate(new Date())}>Today</button>
    </header>
    {loading && <p role="status">Loading United States liturgical calendar...</p>}
    {error && <p role="alert">{error}</p>}
    <p id="litcal-keyboard-help">Use arrow keys to move by day or week, Home and End to move to the start or end of a week.</p>
    <div aria-describedby="litcal-keyboard-help" style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: '0.25rem', marginTop: '1rem' }}>
      {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(value => <strong key={value} style={{ textAlign: 'center', fontSize: '0.8rem' }}>{value}</strong>)}
      {cells.map((day, index) => {
        if (day === null) return <span key={'empty-' + index} />;
        const date = new Date(month.getFullYear(), month.getMonth(), day);
        const value = iso(date);
        const observances = yearData[value] ?? [];
        const color = observances[0]?.colors[0];
        return <button id={'litcal-' + value} key={day} type="button" aria-label={date.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) + (observances.length ? ': ' + observances.map(item => item.name).join('; ') : '')} aria-pressed={selected === value} aria-current={value === iso(new Date()) ? 'date' : undefined} onKeyDown={event => handleDateKey(event, day)} onClick={() => selectDate(date)} style={{ padding: '0.4rem 0.1rem', minWidth: 0, borderBottom: color ? '4px solid ' + (colors[color] ?? '#888') : undefined, fontWeight: selected === value ? 700 : 400 }} title={observances.map(item => item.name).join('; ')}>{day}{observances.length > 0 && <span aria-hidden="true" style={{ display: 'block', fontSize: '0.6rem' }}>●</span>}</button>;
      })}
    </div>
    <div className="panel" aria-live="polite"><h3>{selected}</h3>
      {yearData[selected]?.length ? yearData[selected].map((item, index) => <article key={item.name + index} style={{ marginBottom: '0.8rem' }}><strong>{item.name}</strong><p>{label(item.rank)}{item.holyDay ? ' · Holy Day of Obligation' : ''}</p><p>Season: {item.seasons.map(label).join(', ') || 'Not specified'} · Color: {item.colors.map(label).join(', ') || 'Not specified'}</p></article>) : loading ? <p>Loading observances...</p> : <p>{error || 'No observance details are listed for this date.'}</p>}
    </div>
    <p>Calendar source: romcal, United States regional calendar. Check local diocesan calendars for exceptions.</p>
  </section>;
}
