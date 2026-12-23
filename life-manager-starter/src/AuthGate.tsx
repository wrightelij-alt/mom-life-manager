import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, type User } from 'firebase/auth';
import { auth, firebaseConfigured } from './firebase';

export function AuthGate({ children }: { children: (user: User) => ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    if (!auth) { setLoading(false); return; }
    return onAuthStateChanged(auth, next => { setUser(next); setLoading(false); setError(''); }, () => { setUser(null); setLoading(false); setError('Unable to verify account.'); });
  }, []);
  async function login(event: FormEvent) {
    event.preventDefault();
    if (!auth) return;
    setError('');
    try { await signInWithEmailAndPassword(auth, email.trim(), password); setPassword(''); }
    catch { setError('Sign-in failed. Check your credentials and connection.'); }
  }
  if (!firebaseConfigured) return <main className="auth-screen"><h1>Life Manager</h1><p>Setup incomplete. Configure Firebase locally before signing in. No personal data should be entered.</p></main>;
  if (loading) return <main className="auth-screen" role="status">Checking your account...</main>;
  if (!user) return <main className="auth-screen"><h1>Life Manager</h1><p>Sign in with your existing account. Account creation is disabled until the owner configures access.</p><form onSubmit={login}><label>Email<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></label><button type="submit">Sign in</button>{error&&<p role="alert">{error}</p>}</form></main>;
  return <><div className="session-bar"><span>Signed in</span><button type="button" onClick={async()=>{if(auth){try{await signOut(auth);}catch{setError('Sign-out failed. Please retry.');}}}}>Sign out</button>{error&&<span role="alert">{error}</span>}</div>{children(user)}</>;
}
