import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner } from '../components/common';
import AuthNavigator from './AuthNavigator';
import MainTabNavigator from './MainTabNavigator';

/**
 * Navigation conditionnelle (TP3 partie 8) : connecté, on voit les onglets ; sinon, la connexion.
 * login() et logout() changent `userToken`, et le bon navigateur s'affiche tout seul :
 * après une déconnexion, le bouton Retour ne peut donc pas rouvrir l'application.
 */
export default function RootNavigator() {
  const { userToken, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingSpinner message="Chargement de votre session..." />;
  }

  return userToken ? <MainTabNavigator /> : <AuthNavigator />;
}
