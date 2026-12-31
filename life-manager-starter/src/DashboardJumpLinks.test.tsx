import {describe,it,expect,vi} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {DashboardJumpLink,dashboardDestinations} from './DashboardJumpLinks';

describe('dashboard navigation destinations',()=>{
 it('routes each summary to a distinct implemented page',()=>{
  expect(Object.values(dashboardDestinations)).toEqual(['weekly-meal-planner','household-chores','exercise-planner','prayer-intentions','tasks']);
  expect(new Set(Object.values(dashboardDestinations)).size).toBe(5);
 });
 it('renders an accessible action when navigation is available',()=>{
  const html=renderToStaticMarkup(<DashboardJumpLink destination="weekly-meal-planner" onNavigate={vi.fn()}>Meals</DashboardJumpLink>);
  expect(html).toContain('aria-label="Open Meals"');
  expect(html).toContain('<button');
 });
 it('does not create a dead button without a navigation callback',()=>{
  const html=renderToStaticMarkup(<DashboardJumpLink destination="tasks">Tasks</DashboardJumpLink>);
  expect(html).not.toContain('<button');
 });
});
