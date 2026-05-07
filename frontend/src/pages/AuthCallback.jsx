import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function AuthCallback() {
  const nav = useNavigate();
  const { refresh } = useAuth();

  useEffect(() => {
    // Parse token from URL fragment: /auth/callback#token=...
    const hash = window.location.hash.slice(1);
    const params = new URLSearchParams(hash);
    const token = params.get('token');

    if (!token) {
      nav('/login?error=missing_token', { replace: true });
      return;
    }

    localStorage.setItem('finsight_token', token);
    // Pull /me to populate user, then bounce to dashboard
    authAPI
      .me()
      .then(() => {
        if (refresh) refresh();
        nav('/', { replace: true });
      })
      .catch(() => nav('/login?error=invalid_token', { replace: true }));
  }, [nav, refresh]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-300">
      Signing you in…
    </div>
  );
}
