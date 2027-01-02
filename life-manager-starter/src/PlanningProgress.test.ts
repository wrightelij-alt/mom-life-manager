import {describe,it,expect} from 'vitest';
import {nextPlanningStage,filterPlans} from './PlanningStudio';
import type {StoredRecord} from './recordsRepository';
const stages=['idea','active','finished'];
const rows=[{id:'1',moduleId:'planning-projects',workspaceId:'personal',values:{title:'Paint room',stage:'active',notes:'Living room'}},{id:'2',moduleId:'planning-projects',workspaceId:'personal',values:{title:'Organize closet',stage:'finished',notes:''}}] as StoredRecord[];
describe('planning progress',()=>{it('does not silently restart a finished plan',()=>{expect(nextPlanningStage(stages,'finished')).toBeNull();expect(nextPlanningStage(stages,'active')).toBe('finished');});it('separates finished plans and searches notes',()=>{expect(filterPlans(rows,'','open','finished').map(r=>r.id)).toEqual(['1']);expect(filterPlans(rows,'living','all','finished').map(r=>r.id)).toEqual(['1']);});});
