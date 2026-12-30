import {describe,expect,it} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {IntentionGarden,intentionStatusOf} from './IntentionGarden';
import type {StoredRecord} from './recordsRepository';
const record=(id:string,status?:string):StoredRecord=>({id,moduleId:'prayers',workspaceId:'personal',values:{title:id,...(status?{status}:{})}});
describe('Prayer intention garden',()=>{
 it('treats older records without a status as active',()=>{expect(intentionStatusOf(record('legacy'))).toBe('active');expect(intentionStatusOf(record('unknown','invalid'))).toBe('active');});
 it('shows all three lifecycle counts and active filter',()=>{const html=renderToStaticMarkup(<IntentionGarden items={[record('one'),record('two','answered'),record('three','archived')]} filter="active" onFilter={()=>{}} onNew={()=>{}}/>);expect((html.match(/1 intentions/g)||[])).toHaveLength(3);expect((html.match(/aria-pressed="true"/g)||[])).toHaveLength(1);expect(html).toContain('Show all');});
});
