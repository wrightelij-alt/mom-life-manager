import { loadEnv } from 'vite';
import { initializeApp, deleteApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc, updateDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';

const config = loadEnv('development', process.cwd(), 'VITE_FIREBASE_');
const required = ['VITE_FIREBASE_API_KEY', 'VITE_FIREBASE_AUTH_DOMAIN', 'VITE_FIREBASE_PROJECT_ID', 'VITE_FIREBASE_APP_ID'];
if (required.some(key => !config[key])) throw new Error('Missing Firebase configuration in .env.local');
if (config.VITE_FIREBASE_PROJECT_ID !== 'mom-life-manager') throw new Error('Unexpected project; refusing live test');
if (process.env.LIVE_FIREBASE_TEST !== 'YES') throw new Error('Explicit LIVE_FIREBASE_TEST=YES required');
if (!process.env.TEST_EMAIL || !process.env.TEST_PASSWORD) throw new Error('Provide dummy account credentials in local shell only');
if (Boolean(process.env.SECOND_TEST_EMAIL) !== Boolean(process.env.SECOND_TEST_PASSWORD)) throw new Error('Provide both second-account credentials or neither');

const app = initializeApp({ apiKey: config.VITE_FIREBASE_API_KEY, authDomain: config.VITE_FIREBASE_AUTH_DOMAIN, projectId: config.VITE_FIREBASE_PROJECT_ID, appId: config.VITE_FIREBASE_APP_ID }, `verification-${Date.now()}`);
const auth = getAuth(app);
const db = getFirestore(app);
let ref;
let created = false;
async function mustDeny(label, action) {
  try { await action(); }
  catch (error) {
    if (error.code === 'permission-denied') { console.log(`PASS: ${label} denied`); return; }
    throw error;
  }
  throw new Error(`SECURITY FAILURE: ${label} unexpectedly allowed`);
}
try {
  const credential = await signInWithEmailAndPassword(auth, process.env.TEST_EMAIL, process.env.TEST_PASSWORD);
  const uid = credential.user.uid;
  console.log('PASS: developer test account signed in');
  ref = doc(db, 'users', uid, 'records', `verification-${Date.now()}-${Math.random().toString(36).slice(2)}`);
  await setDoc(ref, { ownerUid: uid, moduleId: 'foundation-verification', workspaceId: 'personal', values: { title: 'Disposable test record' }, schemaVersion: 1, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  created = true;
  console.log('PASS: dummy record created');
  const first = await getDoc(ref);
  if (!first.exists() || first.data().values.title !== 'Disposable test record') throw new Error('Readback mismatch');
  console.log('PASS: dummy record read');
  await updateDoc(ref, { 'values.title': 'Updated disposable test', updatedAt: serverTimestamp() });
  if ((await getDoc(ref)).data()?.values.title !== 'Updated disposable test') throw new Error('Update mismatch');
  console.log('PASS: dummy record updated');
  await signOut(auth);
  console.log('PASS: signed out');
  if (process.env.SECOND_TEST_EMAIL) {
    const second = await signInWithEmailAndPassword(auth, process.env.SECOND_TEST_EMAIL, process.env.SECOND_TEST_PASSWORD);
    if (second.user.uid === uid) throw new Error('Second account has same UID as owner; cannot verify isolation');
    await mustDeny('cross-owner read', () => getDoc(ref));
    await mustDeny('cross-owner create/overwrite', () => setDoc(ref, { ownerUid: second.user.uid, moduleId: 'test', workspaceId: 'personal', values: { title: 'Forbidden' }, schemaVersion: 1, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }));
    await mustDeny('cross-owner update', () => updateDoc(ref, { 'values.title': 'Forbidden' }));
    await mustDeny('cross-owner delete', () => deleteDoc(ref));
    await signOut(auth);
  } else console.log('SKIP: second-account authorization tests (no second credentials)');
} finally {
  if (created && ref) {
    try {
      if (auth.currentUser) await signOut(auth);
      await signInWithEmailAndPassword(auth, process.env.TEST_EMAIL, process.env.TEST_PASSWORD);
      await deleteDoc(ref);
      console.log('PASS: dummy record removed');
    } catch (error) { console.error('CLEANUP REQUIRED: disposable record may remain', error.message); process.exitCode = 1; }
  }
  try { await signOut(auth); } catch { /* no active session */ }
  await deleteApp(app);
}
