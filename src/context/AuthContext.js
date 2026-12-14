import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  getStoredSession,
  loginUser,
  logoutUser,
  registerUser,
} from '../services/authService';

const AuthContext = createContext(null);

/**
 * Fournisseur d'état global pour l'authentification et la session locale.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userToken, setUserToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Reconnexion automatique au lancement si un jeton local est présent
  useEffect(() => {
    let isMounted = true;

    const restoreSession = async () => {
      try {
        const session = await getStoredSession();
        if (isMounted) {
          setUserToken(session.token);
          setUser(session.user);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, []);

  const login = useCallback(async (email, password) => {
    const session = await loginUser({ email, password });
    setUserToken(session.token);
    setUser(session.user);
    return session;
  }, []);

  const register = useCallback(async (fullName, email, password) => {
    const session = await registerUser({ fullName, email, password });
    setUserToken(session.token);
    setUser(session.user);
    return session;
  }, []);

  const logout = useCallback(async () => {
    await logoutUser();
    setUserToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      userToken,
      isLoading,
      login,
      register,
      logout,
    }),
    [user, userToken, isLoading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Hook pratique pour consommer AuthContext dans les écrans.
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé à l’intérieur de AuthProvider.');
  }
  return context;
}

export default AuthContext;
