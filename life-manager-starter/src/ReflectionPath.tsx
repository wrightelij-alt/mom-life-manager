import { useState } from 'react';

export const reflectionPrompts = [
  { key:'gratitude', label:'Gratitude', question:'Where did I notice a gift today?', symbol:'✦' },
  { key:'prayer', label:'Prayer', question:'Who or what needs my prayer today?', symbol:'♡' },
  { key:'action', label:'One small act', question:'What is one loving action I can take?', symbol:'✧' },
] as const;
export type ReflectionPromptKey = typeof reflectionPrompts[number]['key'];
export function ReflectionPath({ onChoose }: { onChoose: (prompt: string) => void }) {
  const [selected,setSelected] = useState<ReflectionPromptKey>('gratitude');
  const active = reflectionPrompts.find(p=>p.key===selected)!;
  return <section className="reflection-path" aria-labelledby="reflection-path-heading">
    <div className="reflection-path-head"><p className="faith-eyebrow">A moment to pause</p><h2 id="reflection-path-heading">Today's quiet path</h2><p>Choose a focus, then carry it into your reflection. There is no score to keep and no streak to protect.</p></div>
    <div className="reflection-path-steps" role="group" aria-label="Reflection focus">
      {reflectionPrompts.map((prompt,index)=><button type="button" key={prompt.key} aria-pressed={selected===prompt.key} onClick={()=>setSelected(prompt.key)}><span className="reflection-path-symbol" aria-hidden="true">{prompt.symbol}</span><span className="reflection-path-number">0{index+1}</span><strong>{prompt.label}</strong></button>)}
    </div>
    <div className="reflection-path-focus" aria-live="polite"><p className="faith-eyebrow">{active.label}</p><p className="reflection-path-question">{active.question}</p><button type="button" className="primary" onClick={()=>onChoose(active.question)}>Reflect on this →</button></div>
  </section>;
}
