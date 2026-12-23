export type RecordItem={id:string;moduleId:string;workspace:string;values:Record<string,string>;createdAt:string};
const KEY='life-manager-prototype-v1';
export function getRecords():RecordItem[]{try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch{return []}}
export function saveRecords(items:RecordItem[]){localStorage.setItem(KEY,JSON.stringify(items))}
export function exportRecords(){const blob=new Blob([JSON.stringify(getRecords(),null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='life-manager-backup.json';a.click();URL.revokeObjectURL(a.href)}
