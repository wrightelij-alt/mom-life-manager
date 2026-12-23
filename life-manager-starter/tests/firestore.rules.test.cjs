const { initializeTestEnvironment, assertSucceeds, assertFails } = require('@firebase/rules-unit-testing');
const { doc, getDoc, setDoc, updateDoc, deleteDoc } = require('firebase/firestore');
const fs = require('node:fs');
const { before, after, test } = require('node:test');
const assert = require('node:assert/strict');

let env;
const projectId = 'demo-life-manager-rules';
const path = uid => `users/${uid}/records/example`;

before(async () => {
  env = await initializeTestEnvironment({ projectId, firestore: { rules: fs.readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8080 } });
});
after(async () => { if (env) await env.cleanup(); });

test('owner can create, read, update and delete a record', async () => {
  const db = env.authenticatedContext('owner-a').firestore();
  const ref = doc(db, path('owner-a'));
  await assertSucceeds(setDoc(ref, { ownerUid: 'owner-a', moduleId: 'test', workspaceId: 'personal', values: { title: 'Test' } }));
  assert.equal((await assertSucceeds(getDoc(ref))).data().ownerUid, 'owner-a');
  await assertSucceeds(updateDoc(ref, { 'values.title': 'Updated' }));
  await assertSucceeds(deleteDoc(ref));
});

test('another signed-in user cannot read or modify owner records', async () => {
  const db = env.authenticatedContext('owner-b').firestore();
  const ref = doc(db, path('owner-a'));
  await assertFails(getDoc(ref));
  await assertFails(setDoc(ref, { ownerUid: 'owner-b' }));
  await assertFails(updateDoc(ref, { ownerUid: 'owner-b' }));
  await assertFails(deleteDoc(ref));
});

test('signed-out clients cannot access records', async () => {
  const db = env.unauthenticatedContext().firestore();
  await assertFails(getDoc(doc(db, path('owner-a'))));
  await assertFails(setDoc(doc(db, path('owner-a')), { ownerUid: 'owner-a' }));
});

test('unknown root collections are denied', async () => {
  const db = env.authenticatedContext('owner-a').firestore();
  await assertFails(setDoc(doc(db, 'public/example'), { title: 'No' }));
  await assertFails(getDoc(doc(db, 'public/example')));
});
