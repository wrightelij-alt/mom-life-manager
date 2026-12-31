import {describe,it,expect} from 'vitest';
import {outlookItems} from './DayOutlook';
import type {StoredRecord} from './recordsRepository';
const row=(id:string,moduleId:string,workspaceId:string,dueDate:string)=>({id,moduleId,workspaceId,values:{title:id,dueDate}} as StoredRecord);
describe('day outlook privacy and date filtering',()=>{it('keeps only personal records for the chosen day and supported modules',()=>{const rows=[row('a','tasks','personal','2026-12-31'),row('b','tasks','family','2026-12-31'),row('c','notes','personal','2026-12-31'),row('d','events','personal','2026-12-30')];expect(outlookItems(rows,'2026-12-31').map(r=>r.id)).toEqual(['a']);});});
