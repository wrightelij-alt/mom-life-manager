import { loadEnv } from 'vite';
import { initializeApp, deleteApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc, updateDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';

/** Developer-only integration smoke test. Never use personal or clinical data. */
const config = loadEnv('development', process.cwd(), 'VITE_FIREBASE_');
const required = ['VITE_FIREBASE_API_KEY', 'VITE_FIREBASE_AUTH_DOMAIN', 'VITE_FIREBASE_PROJECT_ID', 'VITE_FIREBASE_APP_ID'];
if (required.some(key => !config[key])) throw new Error('Missing local Firebase web configuration in .env.local');
if (config.VITE_FIREBASE_PROJECT_ID !== 'mom-life-manager') throw new Error('Unexpected Firebase project; refusing live test');
if (process.env.LIVE_FIREBASE_TEST !== 'YES') throw new Error('Set LIVE_FIREBASE_TEST=YES to explicitly allow dummy test writes');
if (!process.env.TEST_EMAIL || !process.env.TEST_PASSWORD) throw new Error('Set TEST_EMAIL and TEST_PASSWORD in your local shell only; never commit them');

const app = initializeApp({
  apiKey: config.VITE_FIREBASE_API_KEY,
  authDomain: config.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: config.VITE_FIREBASE_PROJECT_ID,
  appId: config.VITE_FIREBASE_APP_ID,
}, `verification-${Date.now()}`);
const auth = getAuth(app);
const db = getFirestore(app);
let ref;
let created = false;
try {
  const credential = await signInWithEmailAndPassword(auth, process.env.TEST_EMAIL, process.env.TEST_PASSWORD);
  const uid = credential.user.uid;
  console.log('PASS: developer test account signed in');
  const id = `verification-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  ref = doc(db, 'users', uid, 'records', id);
  await setDoc(ref, { ownerUid: uid, moduleId: 'foundation-verification', workspaceId: 'personal', values: { title: 'Disposable test record' }, schemaVersion: 1, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  created = true;
  console.log('PASS: dummy record created');
  const first = await getDoc(ref);
  if (!first.exists() || first.data().values.title !== 'Disposable test record') throw new Error('Readback mismatch');
  console.log('PASS: dummy record read');
  await updateDoc(ref, { 'values.title': 'Updated disposable test', updatedAt: serverTimestamp() });
  const updated = await getDoc(ref);
  if (updated.data()?.values.title !== 'Updated disposable test') throw new Error('Update readback mismatch');
  console.log('PASS: dummy record updated');
  await signOut(auth);
  console.log('PASS: signed out');
  if (process.env.SECOND_TEST_EMAIL && process.env.SECOND_TEST_PASSWORD) {
    await signInWithEmailAndPassword(auth, process.env.SECOND_TEST_EMAIL, process.env.SECOND_TEST_PASSWORD);
    try { await getDoc(ref); throw new Error('SECURITY FAILURE: second user read first user record'); }
    catch (error) { if (String(error.message).startsWith('SECURITY FAILURE')) throw error; if (error.code !== 'permission-denied') throw error; }
    console.log('PASS: second account denied access to first account record');
    await signOut(auth);
  } else console.log('SKIP: second-account denial (SECOND_TEST_EMAIL/PASSWORD not provided)');
  console.log('Live verification finished; cleanup follows.');
} finally {
  if (created && ref) {
    try {
      if (auth.currentUser) await signOut(auth);
      await signInWithEmailAndPassword(auth, process.env.TEST_EMAIL, process.env.TEST_PASSWORD);
      await deleteDoc(ref);
      console.log('PASS: dummy record removed');
    } catch (error) { console.error('CLEANUP REQUIRED: disposable record may remain in Firestore', error.message); process.exitCode = 1; }
  }
  try { await signOut(auth); } catch { /* no active session */ }
  await deleteApp(app);
}
