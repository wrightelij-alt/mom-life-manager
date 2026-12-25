import {beforeEach,describe,expect,it,vi} from 'vitest';
import type {Firestore} from 'firebase/firestore';

const firestoreMocks=vi.hoisted(()=>({
 doc:vi.fn(),
 runTransaction:vi.fn(),
 serverTimestamp:vi.fn(),
}));

vi.mock('firebase/firestore',()=>firestoreMocks);

import {completeTaskTransaction} from './completeTaskTransaction';

const database={} as Firestore;
const task=(overrides:Record<string,unknown>={})=>({
 ownerUid:'owner',
 moduleId:'tasks',
 workspaceId:'personal',
 values:{title:'Laundry',dueDate:'2026-12-24',recurrence:'daily',completed:'false',completedOccurrences:'2'},
 ...overrides,
});

function transactionFor(data:Record<string,unknown>|null){
 const transaction={
  get:vi.fn().mockResolvedValue({
   exists:()=>data!==null,
   data:()=>data??undefined,
  }),
  update:vi.fn(),
 };
 firestoreMocks.runTransaction.mockImplementation(async(_db,callback)=>callback(transaction));
 return transaction;
}

describe('atomic recurring task completion',()=>{
 beforeEach(()=>{
  vi.clearAllMocks();
  firestoreMocks.doc.mockReturnValue('task-reference');
  firestoreMocks.serverTimestamp.mockReturnValue('server-time');
 });

 it('advances one recurring occurrence atomically',async()=>{
  const transaction=transactionFor(task());

  await expect(completeTaskTransaction(database,'owner','task-1','2026-12-24')).resolves.toBe(true);

  expect(firestoreMocks.doc).toHaveBeenCalledWith(database,'users','owner','records','task-1');
  expect(transaction.update).toHaveBeenCalledWith('task-reference',{
   values:{
    title:'Laundry',
    dueDate:'2026-12-25',
    recurrence:'daily',
    completed:'false',
    completedOccurrences:'3',
    lastCompletedDueDate:'2026-12-24',
   },
   updatedAt:'server-time',
  });
 });

 it('does not advance a stale occurrence twice',async()=>{
  const transaction=transactionFor(task());

  await expect(completeTaskTransaction(database,'owner','task-1','2026-12-23')).resolves.toBe(false);

  expect(transaction.update).not.toHaveBeenCalled();
 });

 it('rejects records that are not personal tasks for this owner',async()=>{
  transactionFor(task({ownerUid:'another-owner'}));

  await expect(completeTaskTransaction(database,'owner','task-1','2026-12-24')).rejects.toThrow('Not a personal task');
 });

 it('reports a missing task instead of silently succeeding',async()=>{
  transactionFor(null);

  await expect(completeTaskTransaction(database,'owner','missing','2026-12-24')).rejects.toThrow('Task not found');
 });
});
