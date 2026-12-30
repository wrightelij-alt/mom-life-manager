import {describe,it,expect} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {KitchenWeekTable} from './KitchenWeekTable';
import type {StoredRecord} from './recordsRepository';
const noop=()=>{};
describe('Kitchen weekly table',()=>{
 it('shows seven selectable days, a meal and grocery review',()=>{
  const items:StoredRecord[]=[{id:'one',moduleId:'meals',workspaceId:'personal',values:{title:'Vegetable soup',dueDate:'2026-12-28',slot:'dinner',ingredients:'carrots, onions'}}];
  const html=renderToStaticMarkup(<KitchenWeekTable start="2026-12-28" items={items} busy={false} onDate={noop} onEdit={noop} onDelete={noop} onGroceries={noop}/>);
  const dayStrip=html.split('class="kitchen-week-days"')[1]?.split('</div>')[0]??'';
  expect((dayStrip.match(/planned<\/span>/g)||[])).toHaveLength(7);
  expect(html).toContain('Vegetable soup');expect(html).toContain('Review ingredients');expect(html).toContain('Plan dinner');expect(html).toContain('Friday');
 });
 it('renders an empty plate and disabled action while loading',()=>{
  const html=renderToStaticMarkup(<KitchenWeekTable start="2026-12-28" items={[]} busy onDate={noop} onEdit={noop} onDelete={noop} onGroceries={noop}/>);
  expect(html).toContain('Nothing planned yet');expect(html).toContain('disabled=""');expect(html).toContain('0</strong>');
 });
});
