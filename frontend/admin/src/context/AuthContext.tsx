import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from 'react';
import type { UserDTO } from '../shared/types';
import { apiRequest } from '../services/api';

const ACCESS_TOKEN_STORAGE_KEY = 'ubber_admin_token';
const USER_STORAGE_KEY = 'ubber_admin_user';

interface AuthContextType {
  user: UserDTO | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
}

function unauthorizedError() {
  return { errors: ['USER_UNAUTHORIZED'] };
}

function requireToken(candidateToken: string | null): string {
  if (!candidateToken) {
    throw unauthorizedError();
  }
  return candidateToken;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserDTO | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isHydrated, setIsHydrated] = useState(false);

  const clearAuthState = useCallback(() => {
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
      window.localStorage.removeItem(USER_STORAGE_KEY);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const activeToken = requireToken(token);
    const me = await apiRequest<UserDTO>(`/auth/me`, {
      method: 'GET',
      token: activeToken,
    });
    setUser(me);
    setIsAuthenticated(true);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(me));
    }
  }, [requireToken, token]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      setIsHydrated(true);
      return;
    }

    const storedToken = window.localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY);
    if (storedToken) {
      setToken(storedToken);
    }

    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    if (!token) {
      setUser(null);
      setIsAuthenticated(false);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    refreshUser()
      .catch(() => {
        if (!cancelled) {
          clearAuthState();
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [clearAuthState, isHydrated, token, refreshUser]);

  const login = useCallback(
    async (email: string, password: string) => {
      setIsLoading(true);

      try {
        const response = await apiRequest<{ token: string; user: UserDTO }>(
          '/auth/login',
          {
            method: 'POST',
            body: { email, password },
          },
        );

        const nextToken = response.token;

        if (typeof window !== 'undefined') {
          window.localStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, nextToken);
        }

        setToken(nextToken);
        setUser(response.user);
        setIsAuthenticated(true);

        if (typeof window !== 'undefined') {
          window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(response.user));
        }
      } catch (error: any) {
        clearAuthState();
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    [clearAuthState],
  );

  const logout = useCallback(() => {
    clearAuthState();
  }, [clearAuthState]);

  const value = useMemo<AuthContextType>(
    () => ({
      user,
      token,
      isAuthenticated,
      isLoading,
      login,
      logout,
      refreshUser,
    }),
    [user, token, isAuthenticated, isLoading, login, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
