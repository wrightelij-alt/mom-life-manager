import {useState} from 'react';
import type {User} from 'firebase/auth';
import {db} from './firebase';
import {createRecordsRepository} from './recordsRepository';
import {makeExport} from './recordExport';
export function ExportRecordsButton({user}:{user:User}){
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 async function download(){if(busy)return;setError('');if(!db){setError('Database is not configured.');return;}
  if(!window.confirm('This will download a readable JSON copy of your records to this device. Anyone with the file can read it. Continue?'))return;
  setBusy(true);
  try{const records=await createRecordsRepository(db,user.uid).list();const payload=JSON.stringify(makeExport(records),null,2);const blob=new Blob([payload],{type:'application/json'});const url=URL.createObjectURL(blob);try{const link=document.createElement('a');link.href=url;link.download=`mom-life-manager-export-${new Date().toISOString().slice(0,10)}.json`;document.body.appendChild(link);link.click();link.remove();}finally{setTimeout(()=>URL.revokeObjectURL(url),1000);}}
  catch{setError('Export failed. No file was created. Check connection and permissions.');}
  finally{setBusy(false);}
 }
 return <section aria-label="Export records"><p>Export creates an unencrypted copy on this device. Keep it private and delete unwanted copies.</p><button type="button" disabled={busy} onClick={()=>void download()}>{busy?'Preparing export...':'Download JSON export'}</button>{error&&<p role="alert">{error}</p>}</section>;
}
