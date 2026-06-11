/** Estado global de sesion del asesor. */
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as authService from '../services/authService';
import { clearSession, loadSession, Session } from '../services/session';
import { setOnUnauthorized } from '../services/http';
import { registerPushToken } from '../services/pushService';
import { isExpired } from '../utils/jwt';

interface AuthContextValue {
  session: Session | null;
  /** Cargando la sesion persistida al arrancar. */
  initializing: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<Session>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [initializing, setInitializing] = useState(true);

  const logout = useCallback(async () => {
    await clearSession();
    setSession(null);
  }, []);

  // Carga la sesion guardada al arrancar; si el token expiro, la limpia.
  useEffect(() => {
    (async () => {
      try {
        const s = await loadSession();
        if (s && !isExpired(s.token)) {
          setSession(s);
          void registerPushToken(); // sesion restaurada: re-registra el token FCM
        } else if (s) {
          await clearSession();
        }
      } finally {
        setInitializing(false);
      }
    })();
  }, []);

  // Token expirado/invalido en una llamada al MS3 -> vuelve a Login.
  useEffect(() => {
    setOnUnauthorized(() => {
      void logout();
    });
  }, [logout]);

  const login = useCallback(async (email: string, password: string) => {
    const s = await authService.login(email, password);
    setSession(s);
    void registerPushToken(); // ya hay JWT: registra el token FCM para push real
    return s;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      initializing,
      isAuthenticated: !!session,
      login,
      logout,
    }),
    [session, initializing, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
