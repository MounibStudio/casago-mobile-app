import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CustomButton from './CustomButton';
import { colors, radius, spacing, typography } from '../../theme';

/**
 * Bandeau d'erreur : un message clair et un bouton « Réessayer » (TP5 partie 3).
 * Sans message, rien n'est affiché ; sans `onRetry`, le bouton est caché.
 */
export default function ErrorBanner({ message, onRetry }) {
  if (!message) return null;

  return (
    <View style={styles.container} accessibilityRole="alert">
      <View style={styles.row}>
        <Ionicons name="alert-circle" size={22} color={colors.error} />
        <Text style={styles.message}>{message}</Text>
      </View>
      {onRetry ? (
        <CustomButton
          title="Réessayer"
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
