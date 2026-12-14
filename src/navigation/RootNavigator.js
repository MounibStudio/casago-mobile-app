import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner } from '../components/common';
import AuthNavigator from './AuthNavigator';
import MainTabNavigator from './MainTabNavigator';

/**
 * Bascule entre le flux d'authentification et les onglets principaux
 * selon la session stockée dans AuthContext.
 */
export default function RootNavigator() {
  const { userToken, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingSpinner message="Chargement de votre session..." />;
  }

  return userToken ? <MainTabNavigator /> : <AuthNavigator />;
}
