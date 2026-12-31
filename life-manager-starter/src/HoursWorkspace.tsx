import {useState} from 'react';
import './hours-experience.css';
import './hours-english.css';
const hours=[
 {id:'Office of Readings',time:'Any time',detail:'A longer time for Scripture and spiritual reading.'},
 {id:'Morning Prayer',time:'Morning',detail:'Begin the day with praise and thanksgiving.'},
 {id:'Midmorning Prayer',time:'Midmorning',detail:'Pause in the morning for a short hour of prayer.'},
 {id:'Midday Prayer',time:'Midday',detail:'Pause at the center of the day.'},
 {id:'Midafternoon Prayer',time:'Afternoon',detail:'Return to prayer later in the day.'},
 {id:'Evening Prayer',time:'Evening',detail:'Give thanks as the day draws to a close.'},
 {id:'Night Prayer',time:'Before rest',detail:'Entrust the night to God.'},
] as const;
const iso=(date:Date)=>[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
const valid=(value:string)=>/^\d{4}-\d{2}-\d{2}$/.test(value)&&iso(new Date(value+'T12:00:00'))===value;
export function HoursWorkspace(){
 const [date,setDate]=useState(()=>iso(new Date()));
 const [selected,setSelected]=useState<string>('Morning Prayer');
 const current=hours.find(item=>item.id===selected)??hours[1];
 return <section className="hours-experience" aria-labelledby="hours-title">
  <header><p className="faith-eyebrow">Prayer throughout the day</p><h1 id="hours-title">Liturgy of the Hours</h1><p>Choose a date and an hour, then open the English prayer texts from a dedicated source.</p></header>
  <div className="hours-arc"><div className="hours-date"><label>Prayer date <input type="date" value={date} onChange={event=>setDate(event.target.value)}/></label><button type="button" onClick={()=>setDate(iso(new Date()))}>Return to today</button></div><div className="hours-selector" role="group" aria-label="Choose a prayer hour">{hours.map((item,index)=><button type="button" key={item.id} aria-pressed={selected===item.id} onClick={()=>setSelected(item.id)}><span className="hours-orbit" aria-hidden="true">{index===0?'✦':index===6?'☾':index+1}</span><strong>{item.id}</strong><small>{item.time}</small></button>)}</div><div className="hours-focus"><p className="faith-eyebrow">Selected prayer</p><h2>{current.id}</h2><p>{current.detail}</p><p>{valid(date)?'For '+date:'Choose a valid date.'}</p></div></div>
  <div className="hours-reader"><h2>Pray in English</h2><p>English liturgical prayer texts are provided by authorized publishers. Open the English source and choose <strong>{current.id}</strong>{valid(date)?<> for <strong>{date}</strong></>:''}. Your date and hour selection are not transferred automatically.</p><div className="hours-english-links"><a href="https://<scrubbed-url-domain>/m2/breviario.php?lang=en" target="_blank" rel="noopener noreferrer">Open English iBreviary ↗</a><a href="https://<scrubbed-url-domain>" target="_blank" rel="noopener noreferrer">Open Divine Office in English ↗</a></div><p>Daytime Prayer may be grouped under one menu at the external source. No Spanish prayer text is loaded or displayed in this workspace.</p><p className="warning">The full English text is not hosted inside Mom Life Manager. This avoids reproducing copyrighted liturgical translations without permission.</p></div>
 </section>;
}
