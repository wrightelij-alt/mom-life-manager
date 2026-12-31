import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, connectAuthEmulator, type Auth } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator, type Firestore } from 'firebase/firestore';
const required = ['VITE_FIREBASE_API_KEY', 'VITE_FIREBASE_AUTH_DOMAIN', 'VITE_FIREBASE_PROJECT_ID', 'VITE_FIREBASE_APP_ID'] as const;
const env = import.meta.env;
export const firebaseConfigured = required.every(key => typeof env[key] === 'string' && env[key].trim().length > 0);
export const firebaseApp: FirebaseApp | null = firebaseConfigured ? (getApps()[0] ?? initializeApp({apiKey:env.VITE_FIREBASE_API_KEY,authDomain:env.VITE_FIREBASE_AUTH_DOMAIN,projectId:env.VITE_FIREBASE_PROJECT_ID,appId:env.VITE_FIREBASE_APP_ID,storageBucket:env.VITE_FIREBASE_STORAGE_BUCKET||undefined,messagingSenderId:env.VITE_FIREBASE_MESSAGING_SENDER_ID||undefined})) : null;
export const auth: Auth | null = firebaseApp ? getAuth(firebaseApp) : null;
export const db: Firestore | null = firebaseApp ? getFirestore(firebaseApp) : null;
// Explicit opt-in, loopback-only, and disabled in production builds.
if(import.meta.env.DEV&&env.VITE_FIREBASE_EMULATORS==='true'&&auth&&db){
 const loopback='127.0.0.1';
 connectAuthEmulator(auth,['http:','',loopback+':9099'].join('/'),{disableWarnings:true});
 connectFirestoreEmulator(db,loopback,8080);
}
