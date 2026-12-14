
import React from 'react';

import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  colors,
  spacing,
  typography,
} from '../../theme';

/**
 * Indicateur de chargement commun CasaGo.
 */
export default function LoadingSpinner({
  message,
  size = 'large',
  style,
}) {
  return (
    <View style={[styles.container, style]}>
      <ActivityIndicator
        size={size}
        color={colors.primary}
        accessibilityRole="progressbar"
        accessibilityLabel={
          message || 'Chargement en cours'
        }
        accessibilityState={{
          busy: true,
        }}
      />

      {message ? (
        <Text
          accessibilityLiveRegion="polite"
          style={styles.message}
        >
          {message}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,

    alignItems: 'center',
    justifyContent: 'center',

    padding: spacing.lg,
    gap: spacing.ms,
  },

  message: {
    ...typography.bodyMedium,

    color: colors.textSecondary,

    textAlign: 'center',
    maxWidth: 320,
  },
});
