
import React, { memo } from 'react';

import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import {
  LINE_TYPE_LABELS,
} from '../../data/casablancaLines';

import {
  colors,
  radius,
  spacing,
  typography,
} from '../../theme';

// Calcul de la luminosite relative
function getLuminance(hex) {
  const rgb = hex
    .replace('#', '')
    .match(/.{2}/g)
    .map((value) => {
      const channel = parseInt(value, 16) / 255;

      return channel <= 0.04045
        ? channel / 12.92
        : Math.pow(
            (channel + 0.055) / 1.055,
            2.4
          );
    });

  return (
    0.2126 * rgb[0] +
    0.7152 * rgb[1] +
    0.0722 * rgb[2]
  );
}

// Calcul du contraste entre deux couleurs
function getContrast(color1, color2) {
  const lum1 = getLuminance(color1);
  const lum2 = getLuminance(color2);

  return (
    (Math.max(lum1, lum2) + 0.05) /
    (Math.min(lum1, lum2) + 0.05)
  );
}

// Choisir automatiquement un texte lisible
function getBadgeTextColor(background) {
  if (getContrast(background, colors.text) >= 4.5) {
    return colors.text;
  }

  if (getContrast(background, '#FFFFFF') >= 4.5) {
    return '#FFFFFF';
  }

  return '#000000';
}

/**
 * Carte reutilisable d'une ligne de transport.
 * Design System : Atlantic Blue.
 */
function LineCard({
  line,
  isFavorite = false,
  onPress,
  onToggleFavorite,
}) {
  const {
    id,
    code,
    name,
    type,
    color,
    terminus,
    frequencyMin,
    lengthKm,
  } = line;

  const badgeColor =
    /^#[0-9a-f]{6}$/i.test(color)
      ? color
      : colors.primary;

  const badgeTextColor =
    getBadgeTextColor(badgeColor);

  const handlePress = () => {
    onPress?.(line);
  };

  const handleToggleFavorite = () => {
    onToggleFavorite?.(id);
  };

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          `Ligne ${code}, ${terminus.from} à ${terminus.to}`
        }
        onPress={handlePress}
        style={({ pressed }) => [
          styles.mainAction,
          pressed && styles.cardPressed,
        ]}
      >
        <View
          style={[
            styles.badge,
            {
              backgroundColor: badgeColor,
            },
          ]}
        >
          <Text
            style={[
              styles.badgeText,
              {
                color: badgeTextColor,
              },
            ]}
          >
            {code}
          </Text>
        </View>

        <View style={styles.content}>
          <View style={styles.titleRow}>
            <Text style={styles.name}>
              {name}
            </Text>

            <Text style={styles.typeLabel}>
              {LINE_TYPE_LABELS[type] || type}
            </Text>
          </View>

          <Text style={styles.terminus}>
            {terminus.from} ↔ {terminus.to}
          </Text>

          <Text style={styles.meta}>
            Toutes les {frequencyMin} min · {lengthKm} km
          </Text>
        </View>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          isFavorite
            ? `Retirer la ligne ${code} des favoris`
            : `Ajouter la ligne ${code} aux favoris`
        }
        accessibilityState={{
          selected: isFavorite,
        }}
        onPress={handleToggleFavorite}
        style={({ pressed }) => [
          styles.favoriteButton,
          pressed && styles.favoritePressed,
        ]}
      >
        <Ionicons
          name={
            isFavorite
              ? 'star'
              : 'star-outline'
          }
          size={23}
          color={
            isFavorite
              ? colors.warningDark
              : colors.textSecondary
          }
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,

    backgroundColor: colors.surface,

    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,

    padding: spacing.ms,
  },

  mainAction: {
    flex: 1,
    minWidth: 0,

    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,

    minHeight: 52,
  },

  cardPressed: {
    opacity: 0.8,
  },

  badge: {
    minWidth: 52,
    minHeight: 52,

    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,

    alignItems: 'center',
    justifyContent: 'center',

    borderRadius: radius.sm,
  },

  badgeText: {
    ...typography.h3,
    fontWeight: '700',
  },

  content: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xs,
  },

  titleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.xs,
  },

  name: {
    ...typography.h3,
    color: colors.text,
    flexShrink: 1,
  },

  typeLabel: {
    ...typography.caption,
    color: colors.primary,

    backgroundColor: colors.primaryLight,

    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,

    overflow: 'hidden',
  },

  terminus: {
    ...typography.caption,
    color: colors.textSecondary,
  },

  meta: {
    ...typography.caption,
    color: colors.textMuted,
  },

  favoriteButton: {
    minWidth: 44,
    minHeight: 44,

    borderRadius: radius.sm,

    alignItems: 'center',
    justifyContent: 'center',
  },

  favoritePressed: {
    backgroundColor: colors.warningLight,
  },
});

export default memo(LineCard);
