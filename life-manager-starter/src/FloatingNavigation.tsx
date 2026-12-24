import {useEffect,useRef,useState,type PointerEvent} from 'react';
export type NavItem={id:string;label:string};
type Position={left:number;top:number};
const SIZE=56;
function clamp(value:number,min:number,max:number){return Math.max(min,Math.min(max,value));}
function bounds(position:Position):Position {if(typeof window==='undefined')return position;return {left:clamp(position.left,0,Math.max(0,window.innerWidth-SIZE)),top:clamp(position.top,0,Math.max(0,window.innerHeight-SIZE))};}
function loadPosition():Position {try{const raw=localStorage.getItem('mom-life-nav-position');if(raw){const parsed:unknown=JSON.parse(raw);if(parsed&&typeof parsed==='object'&&'left' in parsed&&'top' in parsed){const p=parsed as Position;if(Number.isFinite(p.left)&&Number.isFinite(p.top))return bounds(p);}}}catch{/* Private mode may disable storage. */}return bounds({left:24,top:24});}
export function FloatingNavigation({items,active,onNavigate}:{items:NavItem[];active:string;onNavigate:(id:string)=>void}){
 const [position,setPosition]=useState<Position>(loadPosition);
 const [expanded,setExpanded]=useState(false);
 const [dragging,setDragging]=useState(false);
 const [touchMode,setTouchMode]=useState(false);
 const gesture=useRef<{id:number;x:number;y:number;left:number;top:number;moved:boolean}|null>(null);
 const suppressClick=useRef(false);
 const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const latest=useRef(position);
 useEffect(()=>{latest.current=position;},[position]);
 useEffect(()=>{const update=()=>setPosition(p=>bounds(p));window.addEventListener('resize',update);return()=>window.removeEventListener('resize',update);},[]);
 useEffect(()=>{return()=>{if(timer.current)clearTimeout(timer.current);};},[]);
 function cancelTimer(){if(timer.current){clearTimeout(timer.current);timer.current=null;}}
 function openOnHover(){cancelTimer();if(!dragging&&!touchMode&&window.matchMedia('(hover: hover) and (pointer: fine)').matches)setExpanded(true);}
 function closeOnLeave(){cancelTimer();if(!dragging&&!touchMode)timer.current=setTimeout(()=>setExpanded(false),150);}
 function pointerDown(e:PointerEvent<HTMLButtonElement>){if(expanded)return;if(e.button!==0)return;cancelTimer();gesture.current={id:e.pointerId,x:e.clientX,y:e.clientY,left:latest.current.left,top:latest.current.top,moved:false};e.currentTarget.setPointerCapture(e.pointerId);if(e.pointerType!=='mouse')setTouchMode(true);}
 function pointerMove(e:PointerEvent<HTMLButtonElement>){const g=gesture.current;if(!g||g.id!==e.pointerId)return;const dx=e.clientX-g.x,dy=e.clientY-g.y;if(!g.moved&&Math.hypot(dx,dy)<6)return;g.moved=true;setDragging(true);setExpanded(false);const next=bounds({left:g.left+dx,top:g.top+dy});latest.current=next;setPosition(next);}
 function pointerUp(e:PointerEvent<HTMLButtonElement>){const g=gesture.current;if(!g||g.id!==e.pointerId)return;gesture.current=null;suppressClick.current=true;if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);if(g.moved){const final=bounds(latest.current);setPosition(final);try{localStorage.setItem('mom-life-nav-position',JSON.stringify(final));}catch{/* Storage unavailable. */}setDragging(false);}else{setExpanded(v=>!v);}}
 function pointerCancel(){gesture.current=null;setDragging(false);}
 function navigate(id:string){onNavigate(id);setExpanded(false);cancelTimer();}
 return <nav className={`floating-nav${expanded?' is-expanded':''}${dragging?' is-dragging':''}`} aria-label="Main navigation" style={!expanded?{left:position.left,top:position.top}:undefined} onPointerEnter={openOnHover} onPointerLeave={closeOnLeave}>
  <button type="button" className="nav-orb" aria-label={expanded?'Close navigation':'Open or drag navigation'} aria-expanded={expanded} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={pointerCancel} onClick={()=>{if(suppressClick.current){suppressClick.current=false;return;}setExpanded(v=>!v);cancelTimer();}}><span aria-hidden="true">{expanded?'×':'☰'}</span></button>
  {expanded&&<div className="floating-links">{items.map(item=><button type="button" key={item.id} aria-current={active===item.id?'page':undefined} className={active===item.id?'active':''} onClick={()=>navigate(item.id)}>{item.label}</button>)}</div>}
 </nav>;
}
