import React, { createContext, useContext, useEffect, useState } from 'react';
import { getStoredSession, loginUser, logoutUser, registerUser } from '../services/authService';

// 1. Le contexte : un canal de partage entre les composants (TP4 partie 5)
const AuthContext = createContext(null);

/**
 * 2. Le Provider : garde l'utilisateur connecté et le partage avec toute l'application.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userToken, setUserToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const openSession = (session) => {
    setUserToken(session.token);
    setUser(session.user);
  };

  // Au démarrage, une seule fois ([]) : relit la session enregistrée sur le téléphone
  useEffect(() => {
    const restoreSession = async () => {
      try {
        openSession(await getStoredSession());
      } finally {
        setIsLoading(false); // même en cas d'échec, on quitte l'écran de chargement
      }
    };
    restoreSession();
  }, []);

  // En cas d'échec, l'erreur remonte à l'écran, qui affiche le message
  const login = async (email, password) => {
    openSession(await loginUser({ email, password }));
  };

  const register = async (fullName, email, password) => {
    openSession(await registerUser({ fullName, email, password }));
  };

  const logout = async () => {
    await logoutUser();
    openSession({ token: null, user: null });
  };

  return (
    <AuthContext.Provider value={{ user, userToken, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

/** 3. Le hook utilisé par les écrans : const { user } = useAuth(); */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth doit être utilisé à l’intérieur de AuthProvider.');
  return context;
}
