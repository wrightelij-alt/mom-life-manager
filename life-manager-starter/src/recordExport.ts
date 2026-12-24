import type {StoredRecord} from './recordsRepository';
export type ExportBundle={format:'mom-life-manager-records';version:1;exportedAt:string;records:StoredRecord[]};
const allowedWorkspaces=['personal','family','dpc','hospital'];
export function validateExportRecords(records:unknown):records is StoredRecord[] {
 return Array.isArray(records)&&records.length<=100000&&records.every(r=>r&&typeof r==='object'&&typeof r.id==='string'&&r.id.length>0&&typeof r.moduleId==='string'&&r.moduleId.length>0&&allowedWorkspaces.includes(r.workspaceId)&&r.values&&typeof r.values==='object'&&!Array.isArray(r.values)&&Object.entries(r.values).every(([k,v])=>typeof k==='string'&&typeof v==='string'));
}
export function makeExport(records:StoredRecord[],now:Date=new Date()):ExportBundle {
 if(!validateExportRecords(records))throw new Error('Cannot export malformed records');
 if(Number.isNaN(now.getTime()))throw new Error('Invalid export timestamp');
 return {format:'mom-life-manager-records',version:1,exportedAt:now.toISOString(),records:records.map(r=>({...r,values:{...r.values}}))};
}
export function parseExport(json:string):ExportBundle {
 if(json.length>25_000_000)throw new Error('Export file too large');
 let value:unknown;
 try{value=JSON.parse(json);}catch{throw new Error('Invalid JSON');}
 if(!value||typeof value!=='object')throw new Error('Invalid export bundle');
 const bundle=value as Partial<ExportBundle>;
 if(bundle.format!=='mom-life-manager-records'||bundle.version!==1||typeof bundle.exportedAt!=='string'||Number.isNaN(Date.parse(bundle.exportedAt))||!validateExportRecords(bundle.records))throw new Error('Unsupported or invalid export');
 return bundle as ExportBundle;
}
