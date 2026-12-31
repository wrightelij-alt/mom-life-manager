import {describe,it,expect,vi} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {TodaySectionShortcuts} from './TodaySectionShortcuts';
describe('Today section shortcuts',()=>{it('shows connected navigation when a handler is available',()=>{const html=renderToStaticMarkup(<TodaySectionShortcuts onNavigate={vi.fn()}/>);expect(html).toContain('Master Calendar');expect(html).toContain('Family Hub');expect(html).toContain('Travel Map');});it('does not render dead controls without navigation',()=>{expect(renderToStaticMarkup(<TodaySectionShortcuts/>)).toBe('');});});
