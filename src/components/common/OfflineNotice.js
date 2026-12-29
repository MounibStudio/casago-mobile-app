import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { Ionicons } from '@expo/vector-icons';

import { useWeather } from '../../context/WeatherContext';
import { colors, spacing, typography } from '../../theme';

/**
 * Bandeau affiché en haut de l'application quand Internet est coupé.
 *
 * NetInfo (hors TP) prévient à chaque changement de connexion.
 * On s'abonne dans un useEffect, et on se désabonne dans son return (TP4 : nettoyage).
 */
export default function OfflineNotice() {
  const { isOffline, updateNetworkStatus } = useWeather();

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(updateNetworkStatus);
    return unsubscribe;
  }, [updateNetworkStatus]);

  if (!isOffline) return null;

  return (
    <View style={styles.container}>
      <Ionicons name="cloud-offline-outline" size={20} color={colors.saffron} />
      <View style={styles.textBox}>
        <Text style={styles.title}>Mode hors-ligne</Text>
        <Text style={styles.subtitle}>Vos données enregistrées restent disponibles.</Text>
      </View>
    </View>
  );
}

// Tous les styles regroupés en bas du fichier
const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.deep,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xl,
    paddingBottom: spacing.sm,
  },
  textBox: { flex: 1 },
  title: { ...typography.bodyMedium, color: colors.onPrimary, fontWeight: '700' },
  subtitle: { ...typography.caption, color: colors.onDeepMuted },
});
