import {describe,it,expect} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import type {StoredRecord} from './recordsRepository';
import {HomeChorePath} from './HomeChorePath';
const noop=()=>{};
const rows:StoredRecord[]=[{id:'a',moduleId:'household',workspaceId:'personal',values:{title:'Sweep',status:'open',dueDate:'2026-12-30'}},{id:'b',moduleId:'household',workspaceId:'personal',values:{title:'Dishes',status:'done'}}];
describe('Home chore pathway',()=>{
 it('shows real completion progress and actionable open chores',()=>{const html=renderToStaticMarkup(<HomeChorePath items={rows} view="open" onView={noop} onToggle={noop} onEdit={noop} onRemove={noop} busy={false}/>);expect(html).toContain('1</strong>');expect(html).toContain('of 2 complete');expect(html).toContain('Sweep');expect(html).not.toContain('Dishes');expect(html).toContain('Complete: Sweep');});
 it('shows completed items and an empty state',()=>{const html=renderToStaticMarkup(<HomeChorePath items={rows} view="done" onView={noop} onToggle={noop} onEdit={noop} onRemove={noop} busy/>);expect(html).toContain('Dishes');expect(html).not.toContain('Sweep');expect(html).toContain('disabled=""');const empty=renderToStaticMarkup(<HomeChorePath items={[]} view="open" onView={noop} onToggle={noop} onEdit={noop} onRemove={noop} busy={false}/>);expect(empty).toContain('first step');});
});
