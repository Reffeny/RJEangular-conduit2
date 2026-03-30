import { createContext, useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { User } from './user.model';
import { getToken, saveToken, destroyToken } from './jwtService';
import api from '../api/axios';

export type AuthState = 'loading' | 'authenticated' | 'unauthenticated' | 'unavailable';

interface AuthContextValue {
  currentUser: User | null;
  authState: AuthState;
  isAuthenticated: boolean;
  login: (credentials: { email: string; password: string }) => Promise<User>;
  register: (credentials: { username: string; email: string; password: string }) => Promise<User>;
  logout: () => void;
  updateUser: (user: Partial<User>) => Promise<User>;
  setAuth: (user: User) => void;
  purgeAuth: () => void;
}

export const AuthContext = createContext<AuthContextValue>({} as AuthContextValue);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authState, setAuthState] = useState<AuthState>('loading');
  const retryAttempt = useRef(0);
  const retryTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelRetry = useCallback(() => {
    if (retryTimer.current) {
      clearTimeout(retryTimer.current);
      retryTimer.current = null;
    }
  }, []);

  const setAuth = useCallback(
    (user: User) => {
      cancelRetry();
      retryAttempt.current = 0;
      saveToken(user.token);
      setCurrentUser(user);
      setAuthState('authenticated');
    },
    [cancelRetry],
  );

  const purgeAuth = useCallback(() => {
    cancelRetry();
    retryAttempt.current = 0;
    destroyToken();
    setCurrentUser(null);
    setAuthState('unauthenticated');
  }, [cancelRetry]);

  const fetchCurrentUser = useCallback(() => {
    setAuthState('loading');
    return api
      .get<{ user: User }>('/user')
      .then(({ data }) => setAuth(data.user))
      .catch((err) => {
        const status = err.status ?? 0;
        if (status >= 400 && status < 500) {
          purgeAuth();
        } else {
          // 5XX or network error: keep token, schedule retry
          setCurrentUser(null);
          setAuthState('unavailable');
          cancelRetry();
          if (getToken()) {
            const delay = Math.min(2 * Math.pow(2, retryAttempt.current), 16) * 1000;
            retryAttempt.current++;
            retryTimer.current = setTimeout(() => {
              if (getToken()) fetchCurrentUser();
            }, delay);
          }
        }
      });
  }, [setAuth, purgeAuth, cancelRetry]);

  useEffect(() => {
    if (getToken()) {
      fetchCurrentUser();
    } else {
      setAuthState('unauthenticated');
    }
    return () => cancelRetry();
  }, [fetchCurrentUser, cancelRetry]);

  const login = useCallback(
    async (credentials: { email: string; password: string }): Promise<User> => {
      const { data } = await api.post<{ user: User }>('/users/login', { user: credentials });
      setAuth(data.user);
      return data.user;
    },
    [setAuth],
  );

  const register = useCallback(
    async (credentials: { username: string; email: string; password: string }): Promise<User> => {
      const { data } = await api.post<{ user: User }>('/users', { user: credentials });
      setAuth(data.user);
      return data.user;
    },
    [setAuth],
  );

  const logout = useCallback(() => {
    purgeAuth();
  }, [purgeAuth]);

  const updateUser = useCallback(
    async (user: Partial<User>): Promise<User> => {
      const { data } = await api.put<{ user: User }>('/user', { user });
      setCurrentUser(data.user);
      return data.user;
    },
    [],
  );

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        authState,
        isAuthenticated: authState === 'authenticated',
        login,
        register,
        logout,
        updateUser,
        setAuth,
        purgeAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
