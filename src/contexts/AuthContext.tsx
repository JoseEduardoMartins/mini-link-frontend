import { isAxiosError } from 'axios';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { authService, type LoginInput, type RegisterInput } from '@/services/auth.service';
import type { User } from '@/types';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  login: (_input: LoginInput) => Promise<void>;
  register: (_input: RegisterInput) => Promise<void>;
  logout: () => void;
  /** Entra com um token novo (ex.: depois de trocar a senha). */
  setSession: (_auth: { accessToken: string; user: User }) => void;
  updateUser: (_user: User) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(() =>
    authService.storedToken() ? authService.storedUser() : null,
  );
  const [isLoading, setIsLoading] = useState(() => !!authService.storedToken());

  // Valida a sessão guardada. 401 = sessão inválida (o interceptor limpa);
  // rede fora ou 5xx mantêm o usuário guardado.
  useEffect(() => {
    if (!authService.storedToken()) return;
    let active = true;
    authService
      .me()
      .then((fresh) => {
        if (!active) return;
        setUser(fresh);
        authService.saveUser(fresh);
      })
      .catch((err) => {
        if (active && isAxiosError(err) && err.response?.status === 401) setUser(null);
      })
      .finally(() => active && setIsLoading(false));
    return () => {
      active = false;
    };
  }, []);

  // O interceptor do axios avisa quando a sessão caiu em qualquer requisição.
  useEffect(() => {
    const onLogout = () => {
      setUser(null);
      queryClient.clear();
    };
    window.addEventListener('mini-link:logout', onLogout);
    return () => window.removeEventListener('mini-link:logout', onLogout);
  }, [queryClient]);

  const setSession = useCallback((auth: { accessToken: string; user: User }) => {
    authService.save(auth);
    setUser(auth.user);
  }, []);

  const login = useCallback(
    async (input: LoginInput) => setSession(await authService.login(input)),
    [setSession],
  );

  const register = useCallback(
    async (input: RegisterInput) => setSession(await authService.register(input)),
    [setSession],
  );

  const logout = useCallback(() => {
    authService.clear();
    queryClient.clear();
    setUser(null);
  }, [queryClient]);

  const updateUser = useCallback((next: User) => {
    authService.saveUser(next);
    setUser(next);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        isLoading,
        login,
        register,
        logout,
        setSession,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  return ctx;
}
