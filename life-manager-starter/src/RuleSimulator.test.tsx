import {describe,it,expect} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {RuleSimulator,simulateRule,sampleEvents} from './RuleSimulator';

describe('rule draft simulator',()=>{
 it('matches only the selected trigger',()=>{
  expect(simulateRule('meal planned','review grocery list',sampleEvents[1]).matched).toBe(true);
  expect(simulateRule('meal planned','review grocery list',sampleEvents[0]).matched).toBe(false);
 });
 it('does not match unrecognized triggers',()=>{
  expect(simulateRule('unknown','review weekly plan',sampleEvents[0]).matched).toBe(false);
 });
 it('clearly labels the preview as non-executing',()=>{
  const html=renderToStaticMarkup(<RuleSimulator trigger="task completed" action="review next task"/>);
  expect(html).toContain('Nothing is executed');
  expect(html).toContain('without modifying any records');
 });
});
