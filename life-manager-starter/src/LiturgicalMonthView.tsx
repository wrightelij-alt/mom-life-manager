import { useMemo, useState } from 'react';

const iso = (d: Date) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');

/** Date navigation only. Liturgical observances must be supplied by verified calendar data. */
export function LiturgicalMonthView({ onSelect }: { onSelect?: (date: string) => void }) {
  const [selected, setSelected] = useState(() => iso(new Date()));
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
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
  const selectToday = () => selectDate(new Date());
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
  return <section aria-label="Explore calendar dates" className="panel">
    <header style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
      <button type="button" aria-label="Previous month" onClick={() => move(-1)}>Previous</button>
      <h2 style={{ margin: 0 }}>{month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h2>
      <button type="button" aria-label="Next month" onClick={() => move(1)}>Next</button>
      <button type="button" onClick={selectToday}>Today</button>
    </header>
    <p id="litcal-keyboard-help">Use arrow keys to move by day or week, Home and End for the beginning or end of the week.</p>
    <div aria-describedby="litcal-keyboard-help" style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: '0.25rem', marginTop: '1rem' }}>
      {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(label => <strong key={label} style={{ textAlign: 'center', fontSize: '0.8rem' }}>{label}</strong>)}
      {cells.map((day, index) => {
        if (day === null) return <span key={'empty-' + index} />;
        const date = new Date(month.getFullYear(), month.getMonth(), day);
        const value = iso(date);
        return <button id={'litcal-' + value} key={day} type="button" aria-label={date.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })} aria-pressed={selected === value} aria-current={value === iso(new Date()) ? 'date' : undefined} onKeyDown={event => handleDateKey(event, day)} onClick={() => selectDate(date)} style={{ padding: '0.6rem 0', minWidth: 0, fontWeight: selected === value ? 700 : 400 }}>{day}</button>;
      })}
    </div>
    <p aria-live="polite">Selected date: <strong>{selected}</strong></p>
    <p>Liturgical celebrations and colors are not displayed until verified romcal data is connected.</p>
  </section>;
}
