import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '../../theme';

/**
 * Indicateur de chargement centré, avec message optionnel
 * (connexion, récupération météo, calcul d'itinéraire).
 *
 * @param {object} props
 * @param {string} [props.message] Message affiché sous le spinner
 * @param {'small'|'large'} [props.size] Taille de l'`ActivityIndicator`
 */
export default function LoadingSpinner({ message, size = 'large', style }) {
  return (
    <View style={[styles.container, style]}>
      <ActivityIndicator size={size} color={colors.primary} />
      {message ? <Text style={styles.message}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  message: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
});
