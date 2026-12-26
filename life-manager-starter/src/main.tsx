import React, {useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {type User} from 'firebase/auth';
import {visibleModules,canAccessModule} from './registry';
import {AuthGate} from './AuthGate';
import {RecordsPage} from './RecordsPage';
import {ConnectionNotice} from './ConnectionNotice';
import {TodayDashboard} from './TodayDashboard';
import {FloatingNavigation} from './FloatingNavigation';
import {TaskManager} from './TaskManager';
import {applyTheme,initialTheme,type ThemeId} from './theme';
import {MealPlanner} from './MealPlanner';
import './style.css';
import './themes.css';
import './design-system.css';
import './dashboard.css';
import './bento.css';
import './floating-navigation.css';
function App({user}:{user:User}) {
 const [page,setPage]=useState('home');
 const [theme,setTheme]=useState<ThemeId>(initialTheme);
 useEffect(()=>applyTheme(theme),[theme]);
 const available=visibleModules();
 const selected=canAccessModule(page)?available.find(m=>m.id===page):undefined;
const items = [
  { id: 'home', label: 'Today' },
  ...available.map(m => ({ id: m.id, label: m.name })),
  ...(import.meta.env.DEV
    ? [{ id: 'meal-planner', label: 'Meal Planning' }]
    : []),
];
return <><FloatingNavigation items={items} active={page} onNavigate={setPage}/><div className="app-frame"><header className="app-header"><div><strong>Mom Life Manager</strong><p>Private personal workspace</p></div><button type="button" className="theme-switch" onClick={()=>setTheme(t=>t==='lavender-mist'?'obsidian-lavender':'lavender-mist')}>{theme==='lavender-mist'?'Dark mode':'Light mode'}</button></header><main id="main-content" tabIndex={-1}>{import.meta.env.DEV && page === 'meal-planner' ? (
  <MealPlanner key={`${user.uid}:meal-planner`} user={user} />
) : selected?.id === 'tasks' ? (
  <TaskManager key={`${user.uid}:tasks`} user={user} />
) : selected ? (
  <RecordsPage
    key={`${user.uid}:${selected.id}`}
    user={user}module={selected}/>) : (<TodayDashboard user={user} />)}<footer>Pre-release foundation. Do not enter real or sensitive information.</footer></main></div></>;
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><a className="skip-link" href="#main-content">Skip to main content</a><ConnectionNotice/><AuthGate>{user=><App key={user.uid} user={user}/>}</AuthGate></React.StrictMode>);
