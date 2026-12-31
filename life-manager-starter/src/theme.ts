export type ThemeId = 'lavender-mist' | 'obsidian-lavender';
export const themes = {
  'lavender-mist': {id:'lavender-mist',name:'Lavender Mist',cat:'Light Mode',bg:'#F4F1F8',surface:'#FFFFFF',alt:'#ECE6F4',text:'#2B1F3A',muted:'#655578',accent:'#7A5EA8',accentSoft:'#EDE7F7',accent2:'#B56B8A',accent2Soft:'#F6E8EE',border:'#DDD3EB'},
  'obsidian-lavender': {id:'obsidian-lavender',name:'Obsidian Lavender',cat:'Dark Mode',bg:'#15141F',surface:'#201F30',alt:'#2C2A40',text:'#F0EEFC',muted:'#B0ABD1',accent:'#A78BFA',accentSoft:'#312A54',accent2:'#818CF8',accent2Soft:'#262952',border:'#3B3854'}
} as const;
export function themeStorageKey(uid:string){return `mom-life-theme:${uid}`;}
export function initialTheme(uid?:string):ThemeId {if(!uid)return 'lavender-mist';try{return localStorage.getItem(themeStorageKey(uid))==='obsidian-lavender'?'obsidian-lavender':'lavender-mist';}catch{return 'lavender-mist';}}
export function applyTheme(theme:ThemeId,uid?:string):void {document.documentElement.dataset.theme=theme;if(!uid)return;try{localStorage.setItem(themeStorageKey(uid),theme);}catch{/* Storage may be unavailable; keep in-memory theme. */}}
