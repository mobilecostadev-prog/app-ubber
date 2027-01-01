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
import { fetchAuthSession } from '@aws-amplify/core';
import {
  signIn,
  signOut,
  getCurrentUser,
  fetchUserAttributes,
  type AuthUser,
} from 'aws-amplify/auth';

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

function mapAuthUserToUserDTO(user: AuthUser, attributes: Record<string, string>): UserDTO {
  return {
    id: user.userId,
    email: attributes.email ?? '',
    name: attributes.name || attributes.given_name || user.username,
    role: (attributes['custom:role'] || attributes.role || 'ADMIN') as UserDTO['role'],
  };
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
    try {
      const cognitoUser = await getCurrentUser();
      const attributes = await fetchUserAttributes();
      const attrMap: Record<string, string> = {};
      for (const [key, value] of Object.entries(attributes)) {
        if (value !== undefined) {
          attrMap[key] = value;
        }
      }
      const nextUser = mapAuthUserToUserDTO(cognitoUser, attrMap);
      setUser(nextUser);
      setIsAuthenticated(true);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
      }
      // Sincroniza os dados do usuário com o backend Express (se houver) para
      // manter compatibilidade com rotas protegidas que esperam o JWT próprio.
      try {
        const me = await apiRequest<UserDTO>(`/auth/me`, {
          method: 'GET',
          token: activeToken,
        });
        setUser(me);
        if (typeof window !== 'undefined') {
          window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(me));
        }
      } catch {
        // Ignora falha do /auth/me: o token do Cognito já é suficiente.
      }
    } catch {
      // Se não há usuário no Cognito, mantém o estado atual.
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
        await signIn({ username: email, password });

        // O access token do Cognito é obtido da sessão após o sign in
        const session = await fetchAuthSession();
        const nextToken = session.tokens?.accessToken?.toString();

        if (!nextToken) {
          throw unauthorizedError();
        }

        if (typeof window !== 'undefined') {
          window.localStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, nextToken);
        }

        setToken(nextToken);
        setIsAuthenticated(true);

        // Busca os dados do usuário no Cognito
        try {
          const cognitoUser = await getCurrentUser();
          const attributes = await fetchUserAttributes();
          const attrMap: Record<string, string> = {};
          for (const [key, value] of Object.entries(attributes)) {
            if (value !== undefined) {
              attrMap[key] = value;
            }
          }
          const nextUser = mapAuthUserToUserDTO(cognitoUser, attrMap);
          setUser(nextUser);
          if (typeof window !== 'undefined') {
            window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
          }
        } catch {
          // Não bloqueia o login se não conseguir ler atributos do Cognito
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
    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    signOut();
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
