import {useEffect,useId,useRef,useState,type FocusEvent,type KeyboardEvent,type PointerEvent} from 'react';
import {createPortal} from 'react-dom';
import {clampNavPosition} from './navGeometry';
import {PageContextLinks} from './PageContextLinks';
export type NavItem={id:string;label:string};
type Position={left:number;top:number};
const ORB=56;
function bounds(position:Position):Position {if(typeof window==='undefined')return position;return clampNavPosition(position,window.innerWidth,window.innerHeight);}
function loadPosition():Position {try{const raw=localStorage.getItem('mom-life-nav-position');if(raw){const parsed:unknown=JSON.parse(raw);if(parsed&&typeof parsed==='object'&&'left' in parsed&&'top' in parsed){const p=parsed as Position;if(Number.isFinite(p.left)&&Number.isFinite(p.top))return bounds(p);}}}catch{/* Storage may be disabled. */}return bounds({left:24,top:24});}
export function FloatingNavigation({items,active,onNavigate}:{items:NavItem[];active:string;onNavigate:(id:string)=>void}){
 const [position,setPosition]=useState<Position>(loadPosition);
 const [expanded,setExpanded]=useState(false);
 const [dragging,setDragging]=useState(false);
 const [contextSlot,setContextSlot]=useState<HTMLElement|null>(null);
 const linksId=useId();
 const [viewport,setViewport]=useState(()=>({width:typeof window==='undefined'?1024:window.innerWidth,height:typeof window==='undefined'?768:window.innerHeight}));
 const gesture=useRef<{id:number;x:number;y:number;left:number;top:number;moved:boolean;wasExpanded:boolean}|null>(null);
 const suppressClick=useRef(false);
 const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const latest=useRef(position);
 const navElement=useRef<HTMLElement|null>(null);
 const toggle=useRef<HTMLButtonElement|null>(null);
 useEffect(()=>{latest.current=position;},[position]);
 useEffect(()=>{const main=document.querySelector('.app-frame main');if(!main)return;const slot=document.createElement('div');slot.className='page-links-slot';main.prepend(slot);setContextSlot(slot);return()=>{slot.remove();setContextSlot(null);};},[]);
 useEffect(()=>{const update=()=>{setViewport({width:window.innerWidth,height:window.innerHeight});setPosition(p=>bounds(p));};window.addEventListener('resize',update);return()=>window.removeEventListener('resize',update);},[]);
 useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current);},[]);
 function cancelTimer(){if(timer.current){clearTimeout(timer.current);timer.current=null;}}
 function openOnHover(){cancelTimer();if(!dragging&&!gesture.current&&window.matchMedia('(hover: hover) and (pointer: fine)').matches)setExpanded(true);}
 function closeOnLeave(){cancelTimer();if(!dragging&&!gesture.current)timer.current=setTimeout(()=>{timer.current=null;if(!navElement.current?.contains(document.activeElement))setExpanded(false);},150);}
 function handleBlur(e:FocusEvent<HTMLElement>){if(e.relatedTarget instanceof Node&&e.currentTarget.contains(e.relatedTarget))return;if(!e.currentTarget.matches(':hover')){cancelTimer();setExpanded(false);}}
 function handleKeyDown(e:KeyboardEvent<HTMLElement>){if(e.key==='Escape'&&expanded){e.preventDefault();cancelTimer();setExpanded(false);toggle.current?.focus();}}
 function pointerDown(e:PointerEvent<HTMLButtonElement>){if(e.button!==0)return;cancelTimer();gesture.current={id:e.pointerId,x:e.clientX,y:e.clientY,left:latest.current.left,top:latest.current.top,moved:false,wasExpanded:expanded};e.currentTarget.setPointerCapture(e.pointerId);}
 function pointerMove(e:PointerEvent<HTMLButtonElement>){const g=gesture.current;if(!g||g.id!==e.pointerId)return;const dx=e.clientX-g.x,dy=e.clientY-g.y;if(!g.moved&&Math.hypot(dx,dy)<6)return;g.moved=true;setDragging(true);setExpanded(false);const next=bounds({left:g.left+dx,top:g.top+dy});latest.current=next;setPosition(next);}
 function pointerUp(e:PointerEvent<HTMLButtonElement>){const g=gesture.current;if(!g||g.id!==e.pointerId)return;gesture.current=null;suppressClick.current=true;if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);if(g.moved){const final=bounds(latest.current);setPosition(final);try{localStorage.setItem('mom-life-nav-position',JSON.stringify(final));}catch{/* Storage unavailable. */}setDragging(false);}else{setExpanded(!g.wasExpanded);}}
 function pointerCancel(e:PointerEvent<HTMLButtonElement>){const current=gesture.current;if(!current||current.id!==e.pointerId)return;gesture.current=null;if(current.moved){const start=bounds({left:current.left,top:current.top});latest.current=start;setPosition(start);}if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);setDragging(false);}
 function navigate(id:string){onNavigate(id);setExpanded(false);cancelTimer();toggle.current?.focus();}
 const roomRight=Math.max(0,viewport.width-position.left-ORB);
 const roomLeft=Math.max(0,position.left);
 const expandLeft=roomLeft>roomRight;
 const extra=Math.min(520,Math.max(roomLeft,roomRight));
 const width=expanded?ORB+extra:ORB;
 const left=expanded&&expandLeft?position.left-extra:position.left;
 return <><nav ref={navElement} className={`floating-nav${expanded?' is-expanded':''}${dragging?' is-dragging':''}${expandLeft?' expands-left':' expands-right'}`} aria-label="Main navigation" style={{left,top:position.top,width,height:ORB}} onPointerEnter={openOnHover} onPointerLeave={closeOnLeave} onBlur={handleBlur} onKeyDown={handleKeyDown}>
  <button ref={toggle} type="button" className="nav-orb" aria-label={expanded?'Close navigation':'Open or drag navigation'} aria-expanded={expanded} aria-controls={linksId} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={pointerCancel} onClick={()=>{if(suppressClick.current){suppressClick.current=false;return;}setExpanded(v=>!v);cancelTimer();}}><svg aria-hidden="true" focusable="false" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{expanded?<><path d="M18 6 6 18"/><path d="m6 6 12 12"/></>:<><path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/></>}</svg></button>
  <div id={linksId} className="floating-links" aria-hidden={!expanded}>{items.map(item=><button type="button" key={item.id} tabIndex={expanded?0:-1} aria-current={active===item.id?'page':undefined} className={active===item.id?'active':''} onClick={()=>navigate(item.id)}>{item.label}</button>)}</div>
 </nav>{contextSlot&&createPortal(<PageContextLinks items={items} active={active} onNavigate={onNavigate}/>,contextSlot)}</>;
}
