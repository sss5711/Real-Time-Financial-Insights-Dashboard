import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export default function Signup() {
  const { signup } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await signup(email, password, name);
      nav('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Signup failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950">
      <form onSubmit={submit} className="bg-slate-900 p-8 rounded-lg w-full max-w-sm space-y-4">
        <h1 className="text-2xl font-bold">Create your account</h1>
        <input
          type="text"
          placeholder="Name (optional)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full bg-slate-800 px-3 py-2 rounded outline-none"
        />
        <input
          type="email"
          required
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full bg-slate-800 px-3 py-2 rounded outline-none"
        />
        <input
          type="password"
          required
          minLength={8}
          placeholder="Password (min 8 chars)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full bg-slate-800 px-3 py-2 rounded outline-none"
        />
        {error && <div className="text-red-400 text-sm">{error}</div>}
        <button
          disabled={busy}
          className="w-full bg-indigo-600 hover:bg-indigo-500 py-2 rounded font-medium disabled:opacity-50"
        >
          {busy ? 'Creating…' : 'Create account'}
        </button>

        <div className="flex items-center gap-3 my-2">
          <div className="flex-1 h-px bg-slate-700" />
          <span className="text-xs text-slate-500">OR</span>
          <div className="flex-1 h-px bg-slate-700" />
        </div>

        <a
          href={`${API_URL}/api/auth/google`}
          className="w-full flex items-center justify-center gap-3 bg-white text-slate-800 hover:bg-slate-100 py-2 rounded font-medium"
        >
          <svg width="18" height="18" viewBox="0 0 18 18">
            <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.79 2.72v2.26h2.9c1.7-1.56 2.69-3.86 2.69-6.62z"/>
            <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.9-2.26c-.81.54-1.84.86-3.06.86-2.35 0-4.34-1.59-5.05-3.71H.96v2.34A9 9 0 0 0 9 18z"/>
            <path fill="#FBBC05" d="M3.95 10.71a5.41 5.41 0 0 1 0-3.42V4.96H.96a9 9 0 0 0 0 8.09l3-2.34z"/>
            <path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58A9 9 0 0 0 9 0C5.48 0 2.43 2.02.96 4.96l3 2.34A5.36 5.36 0 0 1 9 3.58z"/>
          </svg>
          Sign up with Google
        </a>

        <p className="text-sm text-slate-400 text-center">
          Have an account? <Link to="/login" className="text-indigo-400">Sign in</Link>
        </p>
      </form>
    </div>
  );
}
