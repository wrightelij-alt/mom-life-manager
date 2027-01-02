import {describe,it,expect} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {KitchenWorkflowTabs} from './KitchenWorkflowTabs';
describe('Kitchen workflow focus',()=>{it('shows only the selected workflow content initially',()=>{const html=renderToStaticMarkup(<KitchenWorkflowTabs plan={<p>Plan content</p>} stock={<p>Stock content</p>} shop={<p>Shop content</p>}/>);expect(html).toContain('Plan content');expect(html).not.toContain('Stock content');expect(html).not.toContain('Shop content');expect(html).toContain('aria-pressed="true"');});});
