import { createContext, useContext, useState, useCallback, ReactNode } from 'react';

interface AuthContextType {
  token: string | null;
  user: any | null;
  login: (token: string, user: any) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(localStorage.getItem('ubber_admin_token'));
  const [user, setUser] = useState<any | null>(() => {
    const raw = localStorage.getItem('ubber_admin_user');
    return raw ? JSON.parse(raw) : null;
  });

  const login = useCallback((tokenValue: string, userValue: any) => {
    setToken(tokenValue);
    setUser(userValue);
    localStorage.setItem('ubber_admin_token', tokenValue);
    localStorage.setItem('ubber_admin_user', JSON.stringify(userValue));
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('ubber_admin_token');
    localStorage.removeItem('ubber_admin_user');
  }, []);

  return (
    <AuthContext.Provider value={{ token, user, login, logout, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}