import {describe,it,expect} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import type {StoredRecord} from './recordsRepository';
import {MovementArc} from './MovementArc';
const noop=()=>{};
const rows:StoredRecord[]=[{id:'a',moduleId:'exercise',workspaceId:'personal',values:{title:'walking',dueDate:'2026-12-31',minutes:'20'}},{id:'b',moduleId:'exercise',workspaceId:'personal',values:{title:'stretching',dueDate:'2026-12-01',minutes:'10'}}];
describe('Wellness movement arc',()=>{
 it('shows planned minutes and upcoming activity',()=>{const html=renderToStaticMarkup(<MovementArc items={rows} filter="upcoming" onFilter={noop} onEdit={noop} onRemove={noop} busy={false} today="2026-12-30"/>);expect(html).toContain('30</strong>');expect(html).toContain('walking');expect(html).not.toContain('stretching');expect(html).toContain('Edit');});
 it('shows earlier activities and a calm empty state',()=>{const html=renderToStaticMarkup(<MovementArc items={rows} filter="past" onFilter={noop} onEdit={noop} onRemove={noop} busy today="2026-12-30"/>);expect(html).toContain('stretching');expect(html).toContain('disabled=""');const empty=renderToStaticMarkup(<MovementArc items={[]} filter="all" onFilter={noop} onEdit={noop} onRemove={noop} busy={false} today="2026-12-30"/>);expect(empty).toContain('first activity');});
});
