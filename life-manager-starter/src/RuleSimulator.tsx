import {useState} from 'react';

export const ruleTriggers=['task completed','meal planned','grocery item added'] as const;
export const ruleActions=['review next task','review grocery list','review weekly plan'] as const;
export type RuleTrigger=typeof ruleTriggers[number];
export type RuleAction=typeof ruleActions[number];
export type SampleEvent={type:RuleTrigger;description:string};
export const sampleEvents:SampleEvent[]=[
 {type:'task completed',description:'A household task is marked complete'},
 {type:'meal planned',description:'A dinner is added to the weekly plan'},
 {type:'grocery item added',description:'Milk is added to the grocery list'},
];
export function simulateRule(trigger:string,action:string,event:SampleEvent){
 const matched=ruleTriggers.includes(trigger as RuleTrigger)&&event.type===trigger;
 return {matched,message:matched?`This example would suggest: ${action}. Nothing is executed.`:'No match. This draft would not suggest anything for that event.'};
}
export function RuleSimulator({trigger,action}:{trigger:string;action:string}){
 const [sample,setSample]=useState<RuleTrigger>('task completed');
 const event=sampleEvents.find(item=>item.type===sample)!;
 const result=simulateRule(trigger,action,event);
 return <section className="settings-rule-simulator" aria-label="Rule simulator">
  <h3>Try a sample event</h3>
  <p>Preview what this draft would suggest without modifying any records or running an automation.</p>
  <label>Example event<select value={sample} onChange={e=>setSample(e.target.value as RuleTrigger)}>{sampleEvents.map(item=><option key={item.type} value={item.type}>{item.description}</option>)}</select></label>
  <p role="status"><strong>{result.matched?'Match':'No match'}:</strong> {result.message}</p>
 </section>;
}
