import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {type User} from 'firebase/auth';
import {visibleModules,canAccessModule} from './registry';
import {AuthGate} from './AuthGate';
import {RecordsPage} from './RecordsPage';
import {ConnectionNotice} from './ConnectionNotice';
import './style.css';
function App({user}:{user:User}) {
 const [page,setPage]=useState('home');
 const available=visibleModules();
 const selected=canAccessModule(page)?available.find(m=>m.id===page):undefined;
 return <div className="shell"><aside><h1>Life Manager</h1><p className="sub">Private workspace</p><nav aria-label="Modules"><button type="button" aria-current={page==='home'?'page':undefined} className={page==='home'?'active':''} onClick={()=>setPage('home')}>Home</button>{available.map(m=><button type="button" key={m.id} aria-current={page===m.id?'page':undefined} onClick={()=>setPage(m.id)} className={page===m.id?'active':''}>{m.name}</button>)}</nav></aside><main id="main-content" tabIndex={-1}>{selected?<RecordsPage key={user.uid+':'+selected.id} user={user} module={selected}/>:<><h2>Welcome home</h2><p>No modules are available yet. Mom's survey choices are awaiting review, and untested prototype pages remain hidden.</p></>}<footer>Pre-release foundation. Do not enter real or sensitive information.</footer></main></div>;
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><a className="skip-link" href="#main-content">Skip to main content</a><ConnectionNotice/><AuthGate>{user=><App key={user.uid} user={user}/>}</AuthGate></React.StrictMode>);
