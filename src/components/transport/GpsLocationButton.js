import React, { useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getCurrentCasablancaPosition } from '../../services/locationService';
import { colors, radius, spacing, typography } from '../../theme';

/**
 * Bouton « Ma position » réutilisable pour remplir un champ Départ par GPS.
 * Composant simple basé sur useState + TouchableOpacity + ActivityIndicator.
 */
export default function GpsLocationButton({
  onSelectLocation,
  onError,
  disabled = false,
}) {
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState(null);

  const handlePress = async () => {
    if (loading || disabled) return;

    setLoading(true);
    setLocalError(null);

    try {
      const result = await getCurrentCasablancaPosition();

      if (result.ok && result.place) {
        onSelectLocation?.(result.place, result.nearestStop);
        return;
      }

      const message = result.error || 'Position GPS indisponible.';
      if (onError) {
        onError(message);
      } else {
        setLocalError(message);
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
        disabled={loading || disabled}
        onPress={handlePress}
        style={[styles.button, (loading || disabled) && styles.buttonDisabled]}
      >
        {loading ? (
          <ActivityIndicator size="small" color={colors.primary} />
        ) : (
          <Ionicons name="locate-outline" size={18} color={colors.primary} />
        )}

        <Text style={styles.label}>
          {loading ? 'Localisation en cours...' : 'Ma position GPS'}
        </Text>
      </TouchableOpacity>

      {localError ? <Text style={styles.errorText}>{localError}</Text> : null}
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
