import React from 'react';
import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider } from './src/context/AuthContext';
import { FavoritesProvider } from './src/context/FavoritesContext';
import { WeatherProvider } from './src/context/WeatherContext';
import OfflineNotice from './src/components/common/OfflineNotice';
import RootNavigator from './src/navigation/RootNavigator';
import { colors } from './src/theme';

/**
 * Point d'entrée de CasaGo (TP4 : Contextes globaux ; TP3 : NavigationContainer).
 */
export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <WeatherProvider>
          <FavoritesProvider>
            <View style={styles.container}>
              <OfflineNotice />
              <NavigationContainer>
                <RootNavigator />
                <StatusBar style="light" />
              </NavigationContainer>
            </View>
          </FavoritesProvider>
        </WeatherProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
});
