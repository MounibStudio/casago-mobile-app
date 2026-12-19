import React, { useEffect } from 'react';

import {
  AppState,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import NetInfo from '@react-native-community/netinfo';

import { Ionicons } from '@expo/vector-icons';

import {
  SafeAreaView,
} from 'react-native-safe-area-context';

import { useWeather } from '../../context/WeatherContext';

import {
  colors,
  spacing,
  typography,
} from '../../theme';

/**
 * Bandeau global de connexion CasaGo.
 *
 * Écoute NetInfo et transmet les changements
 * au WeatherContext.
 */
export default function OfflineNotice() {
  const {
    isOffline,
    updateNetworkStatus,
  } = useWeather();

  useEffect(() => {
    let active = true;

    const unsubscribe = NetInfo.addEventListener(
      (state) => {
        if (active) {
          updateNetworkStatus(state);
        }
      }
    );

    // Vérifie aussi la connexion lorsque l'utilisateur
    // revient dans l'application.
    const appStateSubscription =
      AppState.addEventListener(
        'change',
        (nextState) => {
          if (nextState === 'active') {
            NetInfo.refresh().catch(() => {});
          }
        }
      );

    // Nettoyage des écouteurs.
    return () => {
      active = false;
      unsubscribe();
      appStateSubscription.remove();
    };
  }, [updateNetworkStatus]);

  // Le bandeau reste masqué lorsque le réseau fonctionne.
  // L'écouteur NetInfo reste toutefois actif.
  if (!isOffline) {
    return null;
  }

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={styles.container}
    >
      <View
        style={styles.content}
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
      >
        <Ionicons
          name="cloud-offline-outline"
          size={25}
          color={colors.saffron}
        />

        <View style={styles.textContainer}>
          <Text style={styles.title}>
            Mode hors-ligne
          </Text>

          <Text style={styles.subtitle}>
            Vos données enregistrées restent disponibles.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.deep,
    borderBottomWidth: 1,
    borderBottomColor: colors.glassBorder,
  },

  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.ms,
  },

  textContainer: {
    flex: 1,
    gap: spacing.xxs,
  },

  title: {
    ...typography.bodyMedium,
    fontWeight: '700',
    color: colors.onPrimary,
  },

  subtitle: {
    ...typography.caption,
    color: colors.onDeepMuted,
  },
});