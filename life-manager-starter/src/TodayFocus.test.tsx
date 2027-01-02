import {describe,it,expect} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {TodayFocus,focusLanes} from './TodayFocus';
import type {StoredRecord} from './recordsRepository';
const row=(id:string,dueDate:string,priority:string,completed='false')=>({id,moduleId:'tasks',workspaceId:'personal',values:{title:id,dueDate,priority,completed}} as StoredRecord);
describe('Today focus pathway',()=>{const tasks=[row('A','2026-12-30','high'),row('B','2026-12-31','low'),row('C','2026-12-30','high','true')];it('separates open due, priority and completed',()=>{const lanes=focusLanes(tasks,'2026-12-30');expect(lanes.due.map(r=>r.id)).toEqual(['A']);expect(lanes.priority.map(r=>r.id)).toEqual(['A']);expect(lanes.completed.map(r=>r.id)).toEqual(['C']);});it('renders a task action and no private task details',()=>{const html=renderToStaticMarkup(<TodayFocus tasks={tasks} day="2026-12-30" onToggle={()=>{}} busy={false}/>);expect(html).toContain('Focus pathway');expect(html).toContain('Complete A');expect(html).not.toContain('Complete C');});});
