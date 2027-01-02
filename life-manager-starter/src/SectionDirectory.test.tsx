import {describe,it,expect} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {SectionDirectory,blueprintRoute} from './SectionDirectory';
describe('section directory',()=>{
 it('maps implemented pages without inventing unavailable routes',()=>{expect(blueprintRoute('Recipe Book')).toBe('recipe-book');expect(blueprintRoute('Today Dashboard')).toBe('home');expect(blueprintRoute('Professional Licenses')).toBeUndefined();});
 it('lists all fifteen Personal pages with open links',()=>{const html=renderToStaticMarkup(<SectionDirectory sectionId="personal" onNavigate={()=>{}}/>);expect((html.match(/Open page/g)||[]).length).toBe(15);expect(html).toContain('Packing Lists');expect(html).not.toContain('Coming later');expect(html).not.toContain('development preview');});
 it('renders Kitchen pages and their links',()=>{const html=renderToStaticMarkup(<SectionDirectory sectionId="kitchen" onNavigate={()=>{}}/>);expect(html).toContain('Open page');expect(html).toContain('Online Grocery Ordering');});
 it('keeps unimplemented professional pages clearly pending',()=>{const html=renderToStaticMarkup(<SectionDirectory sectionId="dpc" onNavigate={()=>{}}/>);expect((html.match(/Coming later/g)||[]).length).toBe(18);});
});
