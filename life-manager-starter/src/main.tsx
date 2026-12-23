import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import {visibleModules,canAccessModule} from './registry';
import {AuthGate} from './AuthGate';
import './style.css';

function App(){
 const [page,setPage]=useState('home');
 const available=visibleModules();
 const selected=canAccessModule(page)?available.find(m=>m.id===page):undefined;
 return <div className="shell"><aside><h1>Life Manager</h1><p className="sub">Private workspace</p><button className={page==='home'?'active':''} onClick={()=>setPage('home')}>Home</button>{available.map(m=><button key={m.id} onClick={()=>setPage(m.id)} className={page===m.id?'active':''}>{m.name}</button>)}</aside><main><h2>{selected?.name??'Welcome home'}</h2>{selected?<p>This module is not yet connected to secure persistence. It will remain unavailable until its workflow passes acceptance tests.</p>:<p>No modules are available yet. Mom's survey choices are awaiting review, and untested prototype pages remain hidden.</p>}<footer>Pre-release foundation. Do not enter real or sensitive information.</footer></main></div>;
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><AuthGate><App/></AuthGate></React.StrictMode>);
