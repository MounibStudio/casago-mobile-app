import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getCurrentCasablancaPosition } from '../../services/locationService';
import { colors, radius, spacing, typography } from '../../theme';

/**
 * Bouton « Ma position » : remplit le départ avec le GPS.
 * Le lieu trouvé est envoyé à l'écran par la fonction `onSelectLocation` (TP2 : props).
 */
export default function GpsLocationButton({ onSelectLocation, disabled }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const isDisabled = loading || disabled;

  const handlePress = async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await getCurrentCasablancaPosition();
      if (result.place) {
        onSelectLocation(result.place);
      } else {
        setError(result.error || 'Position GPS indisponible.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Utiliser ma position GPS"
        disabled={isDisabled}
        onPress={handlePress}
        style={[styles.button, isDisabled && styles.buttonDisabled]}
      >
        {loading ? (
          <ActivityIndicator size="small" color={colors.primary} />
        ) : (
          <Ionicons name="locate-outline" size={18} color={colors.primary} />
        )}

        <Text style={styles.label}>{loading ? 'Localisation en cours...' : 'Ma position GPS'}</Text>
      </TouchableOpacity>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs,
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  label: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.primary,
  },
  errorText: {
    ...typography.caption,
    color: colors.error,
  },
});
