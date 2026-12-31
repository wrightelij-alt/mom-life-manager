import {describe,it,expect} from 'vitest';
import {lastHomeCare} from './HomeCareHistory';
import type {StoredRecord} from './recordsRepository';
const rows=[{id:'1',moduleId:'home-maintenance',workspaceId:'personal',values:{lastCompleted:'2027-01-02',date:'2027-02-02'}},{id:'2',moduleId:'cleaning-schedule',workspaceId:'personal',values:{lastCompleted:'2027-01-04',date:'2027-01-11'}},{id:'3',moduleId:'home-maintenance',workspaceId:'personal',values:{date:'2027-02-10'}}] as StoredRecord[];
describe('recent home care',()=>{it('shows latest completion dates without inventing missing history',()=>{expect(lastHomeCare(rows).map(r=>r.id)).toEqual(['2','1']);});});
