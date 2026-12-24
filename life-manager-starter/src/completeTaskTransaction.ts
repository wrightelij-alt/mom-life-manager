import {doc,runTransaction,serverTimestamp,type Firestore} from 'firebase/firestore';
import {completionTransition} from './taskCompletion';
/** Atomic compare-and-advance: a retry or second device cannot advance the same occurrence twice. */
export async function completeTaskTransaction(db:Firestore,ownerUid:string,recordId:string,expectedDueDate:string):Promise<boolean> {
 if(!ownerUid.trim()||!recordId.trim())throw new Error('Owner and task ID required');
 const reference=doc(db,'users',ownerUid,'records',recordId);
 return runTransaction(db,async transaction=>{
  const snapshot=await transaction.get(reference);
  if(!snapshot.exists())throw new Error('Task not found');
  const data=snapshot.data();
  if(data.ownerUid!==ownerUid||data.moduleId!=='tasks'||data.workspaceId!=='personal'||!data.values||typeof data.values.title!=='string')throw new Error('Not a personal task');
  const next=completionTransition(data.values as Record<string,string>,expectedDueDate);
  if(!next)return false;
  transaction.update(reference,{values:next,updatedAt:serverTimestamp()});
  return true;
 });
}
