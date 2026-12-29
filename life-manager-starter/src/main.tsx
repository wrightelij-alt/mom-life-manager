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
import {MealPlanner} from './MealPlanner';
import {ExercisePlanner} from './ExercisePlanner';
import {PrayerIntentions} from './PrayerIntentions';
import {SpiritualHome} from './SpiritualHome';
import {HouseholdChores} from './HouseholdChores';
import {GroceryList} from './GroceryList';
import {RecipeBook} from './RecipeBook';
import {applyTheme,initialTheme,type ThemeId} from './theme';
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
  const selected=canAccessModule(page)?available.find(module=>module.id===page):undefined;
  const items=[
    {id:'home',label:'Today'},
    ...available.map(module=>({id:module.id,label:module.name})),
    ...(import.meta.env.DEV ? [{id:'meal-planner',label:'Meal Planning'},{id:'exercise-planner',label:'Exercise & Movement'},{id:'spiritual-home',label:'Catholic Home'},{id:'prayer-intentions',label:'Prayer Intentions'},{id:'household-chores',label:'Household Chores'},{id:'grocery-lists',label:'Grocery Lists'},{id:'recipe-book',label:'Recipe Book'}] : []),
  ];
  let content: React.ReactNode;
  if (import.meta.env.DEV && page==='meal-planner') content=<MealPlanner key={`${user.uid}:meal-planner`} user={user}/>;
  else if (import.meta.env.DEV && page==='exercise-planner') content=<ExercisePlanner key={`${user.uid}:exercise-planner`} user={user}/>;
  else if (import.meta.env.DEV && page==='spiritual-home') content=<SpiritualHome key={`${user.uid}:spiritual-home`} user={user}/>;
  else if (import.meta.env.DEV && page==='prayer-intentions') content=<PrayerIntentions key={`${user.uid}:prayer-intentions`} user={user}/>;
  else if (import.meta.env.DEV && page==='household-chores') content=<HouseholdChores key={`${user.uid}:household-chores`} user={user}/>;
  else if (import.meta.env.DEV && page==='grocery-lists') content=<GroceryList key={`${user.uid}:grocery-lists`} user={user}/>;
  else if (import.meta.env.DEV && page==='recipe-book') content=<RecipeBook key={`${user.uid}:recipe-book`} user={user}/>;
  else if (selected?.id==='tasks') content=<TaskManager key={`${user.uid}:tasks`} user={user}/>;
  else if (selected) content=<RecordsPage key={`${user.uid}:${selected.id}`} user={user} module={selected}/>;
  else content=<TodayDashboard user={user}/>;
  return <><FloatingNavigation items={items} active={page} onNavigate={setPage}/><div className="app-frame"><header className="app-header"><div><strong>Mom Life Manager</strong><p>Private personal workspace</p></div><button type="button" className="theme-switch" onClick={()=>setTheme(current=>current==='lavender-mist'?'obsidian-lavender':'lavender-mist')}>{theme==='lavender-mist'?'Dark mode':'Light mode'}</button></header><main id="main-content" tabIndex={-1}>{content}<footer>Pre-release foundation. Do not enter real or sensitive information.</footer></main></div></>;
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><a className="skip-link" href="#main-content">Skip to main content</a><ConnectionNotice/><AuthGate>{user=><App key={user.uid} user={user}/>}</AuthGate></React.StrictMode>);
