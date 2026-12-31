import type {ReactNode} from 'react';

export type DashboardDestination='meal-dashboard'|'home-dashboard'|'wellness-dashboard'|'prayer-intentions'|'tasks';
export const dashboardDestinations:Record<'Meals'|'Home care'|'Movement'|'Prayer'|'Tasks',DashboardDestination>={
 Meals:'meal-dashboard',
 'Home care':'home-dashboard',
 Movement:'wellness-dashboard',
 Prayer:'prayer-intentions',
 Tasks:'tasks',
};

export function DashboardJumpLink({destination,onNavigate,children}:{destination:DashboardDestination;onNavigate?:(page:string)=>void;children:ReactNode}){
 if(!onNavigate)return <span>{children}</span>;
 return <button type="button" className="dashboard-jump" onClick={()=>onNavigate(destination)} aria-label={`Open ${children}`}>{children}<span aria-hidden="true"> ↗</span></button>;
}
