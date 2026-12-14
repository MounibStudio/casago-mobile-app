import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CustomButton from './CustomButton';
import { colors, radius, spacing, typography } from '../../theme';

/**
 * Bandeau d'erreur réutilisable : message clair + bouton « Réessayer ».
 *
 * @param {object} props
 * @param {string} props.message Message affiché (ex. `error.message` venant d'apiClient)
 * @param {() => void} [props.onRetry] Relance l'action ; sans lui, pas de bouton
 * @param {string} [props.retryLabel] Libellé du bouton
 */
export default function ErrorBanner({ message, onRetry, retryLabel = 'Réessayer' }) {
  if (!message) {
    return null;
  }

  return (
    <View style={styles.container} accessibilityRole="alert">
      <View style={styles.row}>
        <Ionicons name="alert-circle" size={22} color={colors.error} />
        <Text style={styles.message}>{message}</Text>
      </View>
      {onRetry ? (
        <CustomButton
          title={retryLabel}
          onPress={onRetry}
          variant="danger"
          icon={<Ionicons name="refresh" size={18} color={colors.surface} />}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'stretch',
    backgroundColor: colors.errorLight,
    borderColor: colors.error,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  message: {
    ...typography.bodyMedium,
    color: colors.text,
    flex: 1,
  },
});
