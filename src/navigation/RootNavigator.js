import React, { useState } from 'react';
import AuthNavigator from './AuthNavigator';
import MainTabNavigator from './MainTabNavigator';

/**
 * Bascule entre le flux d'authentification et les onglets principaux.
 * Sera connecté à AuthContext lors de l'issue #9 (Sprint 1).
 */
export default function RootNavigator() {
  const [userToken, setUserToken] = useState(null);

  if (!userToken) {
    return <AuthNavigator onDemoLogin={() => setUserToken('demo-token')} />;
  }

  return <MainTabNavigator onDemoLogout={() => setUserToken(null)} />;
}
