import { useMemo, useState } from 'react';

const iso = (d: Date) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');

/** Calendar navigation only. Observances must come from romcal, never inferred from dates. */
export function LiturgicalMonthView({ onSelect }: { onSelect?: (date: string) => void }) {
  const [selected, setSelected] = useState(() => iso(new Date()));
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const cells = useMemo(() => {
    const firstWeekday = month.getDay();
    const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    return [...Array(firstWeekday).fill(null), ...Array.from({ length: count }, (_, i) => i + 1)] as (number | null)[];
  }, [month]);
  const move = (delta: number) => setMonth(current => new Date(current.getFullYear(), current.getMonth() + delta, 1));
  const select = (day: number) => {
    const value = iso(new Date(month.getFullYear(), month.getMonth(), day));
    setSelected(value);
    onSelect?.(value);
  };
  const selectToday = () => {
    const d = new Date();
    const value = iso(d);
    setMonth(new Date(d.getFullYear(), d.getMonth(), 1));
    setSelected(value);
    onSelect?.(value);
  };
  return <section aria-label="Explore calendar dates" className="panel">
    <header style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
      <button type="button" aria-label="Previous month" onClick={() => move(-1)}>Previous</button>
      <h2 style={{ margin: 0 }}>{month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h2>
      <button type="button" aria-label="Next month" onClick={() => move(1)}>Next</button>
      <button type="button" onClick={selectToday}>Today</button>
    </header>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: '0.25rem', marginTop: '1rem' }}>
      {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(label => <strong key={label} style={{ textAlign: 'center', fontSize: '0.8rem' }}>{label}</strong>)}
      {cells.map((day, index) => day === null ? <span key={'empty-' + index} /> : <button key={day} type="button" aria-label={iso(new Date(month.getFullYear(), month.getMonth(), day))} aria-pressed={selected === iso(new Date(month.getFullYear(), month.getMonth(), day))} onClick={() => select(day)} style={{ padding: '0.6rem 0', minWidth: 0, fontWeight: selected === iso(new Date(month.getFullYear(), month.getMonth(), day)) ? 700 : 400 }}>{day}</button>)}
    </div>
    <p>Selected date: <strong>{selected}</strong></p>
    <p>Liturgical celebrations and colors are not displayed until verified romcal data is connected.</p>
  </section>;
}
