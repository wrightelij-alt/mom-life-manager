const { initializeTestEnvironment, assertSucceeds, assertFails } = require('@firebase/rules-unit-testing');
const { doc, getDoc, setDoc, updateDoc, deleteDoc, Timestamp } = require('firebase/firestore');
const fs = require('node:fs');
const { before, after, test } = require('node:test');
const assert = require('node:assert/strict');
let env;
const path = uid => `users/${uid}/records/example`;
const record = (ownerUid, moduleId='test') => ({ ownerUid, moduleId, workspaceId: 'personal', values: { title: 'Test' }, schemaVersion: 1, createdAt: Timestamp.now(), updatedAt: Timestamp.now() });
before(async () => { env = await initializeTestEnvironment({ projectId: 'demo-life-manager-rules', firestore: { rules: fs.readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8080 } }); });
after(async () => { if (env) await env.cleanup(); });
test('owner can create, read, update and delete', async () => {
  const db = env.authenticatedContext('owner-a').firestore();
  const ref = doc(db, path('owner-a'));
  await assertSucceeds(setDoc(ref, record('owner-a')));
  assert.equal((await assertSucceeds(getDoc(ref))).data().ownerUid, 'owner-a');
  await assertSucceeds(updateDoc(ref, { 'values.title': 'Updated', updatedAt: Timestamp.now() }));
  await assertSucceeds(deleteDoc(ref));
});
test('other owner cannot read, create, update or delete', async () => {
  const db = env.authenticatedContext('owner-b').firestore();
  const ref = doc(db, path('owner-a'));
  await assertFails(getDoc(ref));
  await assertFails(setDoc(ref, record('owner-a')));
  await assertFails(updateDoc(ref, { 'values.title': 'No' }));
  await assertFails(deleteDoc(ref));
});
test('signed-out clients cannot access records', async () => {
  const db = env.unauthenticatedContext().firestore();
  await assertFails(getDoc(doc(db, path('owner-a'))));
  await assertFails(setDoc(doc(db, path('owner-a')), record('owner-a')));
});
test('owner cannot forge ownerUid or modify immutable fields', async () => {
  const db = env.authenticatedContext('owner-a').firestore();
  const ref = doc(db, path('owner-a'));
  await assertFails(setDoc(ref, record('owner-b')));
  await assertSucceeds(setDoc(ref, record('owner-a')));
  await assertFails(updateDoc(ref, { ownerUid: 'owner-b' }));
  await assertFails(updateDoc(ref, { moduleId: 'other' }));
  await assertFails(updateDoc(ref, { createdAt: Timestamp.now() }));
  await assertSucceeds(deleteDoc(ref));
});
test('unknown collections and malformed records are denied', async () => {
  const db = env.authenticatedContext('owner-a').firestore();
  await assertFails(setDoc(doc(db, 'public/example'), { title: 'No' }));
  await assertFails(getDoc(doc(db, 'public/example')));
  await assertFails(setDoc(doc(db, path('owner-a')), { ownerUid: 'owner-a' }));
});
test('personal modules obey owner-only rules and immutable module identity', async () => {
  const modules=['tasks','meals','groceries','exercise','prayers'];
  const owner=env.authenticatedContext('module-owner').firestore();
  const stranger=env.authenticatedContext('module-stranger').firestore();
  for (const moduleId of modules) {
    const ref=doc(owner,`users/module-owner/records/${moduleId}`);
    const strangerRef=doc(stranger,`users/module-owner/records/${moduleId}`);
    await assertSucceeds(setDoc(ref,record('module-owner',moduleId)));
    await assertFails(getDoc(strangerRef));
    await assertFails(updateDoc(strangerRef,{'values.title':'Intrusion',updatedAt:Timestamp.now()}));
    await assertFails(updateDoc(ref,{moduleId:'hospital',updatedAt:Timestamp.now()}));
    await assertSucceeds(updateDoc(ref,{values:{title:'Updated',dueDate:'2026-12-25',completed:'false'},updatedAt:Timestamp.now()}));
    await assertSucceeds(deleteDoc(ref));
  }
});
