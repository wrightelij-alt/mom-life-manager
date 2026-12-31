import {describe,it,expect,vi} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {DashboardJumpLink,dashboardDestinations} from './DashboardJumpLinks';

describe('dashboard navigation destinations',()=>{
 it('routes summaries to distinct section dashboards or direct tools',()=>{
  expect(Object.values(dashboardDestinations)).toEqual(['meal-dashboard','home-dashboard','wellness-dashboard','prayer-intentions','tasks']);
  expect(new Set(Object.values(dashboardDestinations)).size).toBe(5);
 });
 it('renders an accessible action when navigation is available',()=>{
  const html=renderToStaticMarkup(<DashboardJumpLink destination="meal-dashboard" onNavigate={vi.fn()}>Meals</DashboardJumpLink>);
  expect(html).toContain('aria-label="Open Meals"');
  expect(html).toContain('<button');
 });
 it('does not create a dead button without a navigation callback',()=>{
  const html=renderToStaticMarkup(<DashboardJumpLink destination="tasks">Tasks</DashboardJumpLink>);
  expect(html).not.toContain('<button');
 });
});
