import { createContext, useContext, useEffect, useState } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('finsight_token');
    if (!token) {
      setLoading(false);
      return;
    }
    authAPI
      .me()
      .then(({ user }) => setUser(user))
      .catch(() => localStorage.removeItem('finsight_token'))
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const { user, token } = await authAPI.login({ email, password });
    localStorage.setItem('finsight_token', token);
    setUser(user);
  };

  const signup = async (email, password, name) => {
    const { user, token } = await authAPI.signup({ email, password, name });
    localStorage.setItem('finsight_token', token);
    setUser(user);
  };

  const logout = () => {
    localStorage.removeItem('finsight_token');
    setUser(null);
  };

  const refresh = async () => {
    try {
      const { user } = await authAPI.me();
      setUser(user);
    } catch {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
