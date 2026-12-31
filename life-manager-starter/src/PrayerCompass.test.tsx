import {describe,expect,it} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {PrayerCompass,prayerCompassActions} from './PrayerCompass';
import {previewPages} from './sectionNavigation';
describe('Prayer compass',()=>{
 it('links to four implemented Faith pages',()=>{for(const [id] of prayerCompassActions)expect(previewPages.some(page=>page.id===id&&page.section==='faith')).toBe(true);});
 it('puts favorites first and provides accessible controls',()=>{const html=renderToStaticMarkup(<PrayerCompass favorites={['rosary-companion']} onToggle={()=>{}} disabled={false}/>);expect(html.indexOf('Rosary Companion')).toBeLessThan(html.indexOf('Prayer Intentions'));expect((html.match(/aria-pressed=/g)||[])).toHaveLength(4);expect(html).toContain('href="#rosary-companion"');});
});
