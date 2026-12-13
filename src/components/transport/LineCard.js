import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LINE_TYPE_LABELS } from '../../data/casablancaLines';
import { colors, radius, spacing, typography } from '../../theme';

/**
 * Carte d'une ligne de transport (tramway, busway, bus).
 *
 * Affiche le badge couleur officiel, le terminus, le type, la fréquence
 * et une étoile pour ajouter la ligne aux favoris.
 *
 * @param {object} props
 * @param {object} props.line Ligne issue de `casablancaLines`
 * @param {boolean} [props.isFavorite]
 * @param {(line: object) => void} [props.onPress]
 * @param {(lineId: string) => void} [props.onToggleFavorite]
 */
function LineCard({ line, isFavorite = false, onPress, onToggleFavorite }) {
  const { id, code, name, type, color, terminus, frequencyMin, lengthKm } = line;

  const handlePress = () => {
    if (onPress) {
      onPress(line);
    }
  };

  const handleToggleFavorite = () => {
    if (onToggleFavorite) {
      onToggleFavorite(id);
    }
  };

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Ligne ${code}, ${terminus.from} à ${terminus.to}`}
        onPress={handlePress}
        style={({ pressed }) => [styles.mainAction, pressed && styles.cardPressed]}
      >
        <View style={[styles.badge, { backgroundColor: color }]}>
          <Text style={styles.badgeText}>{code}</Text>
        </View>

        <View style={styles.content}>
          <View style={styles.titleRow}>
            <Text style={styles.name} numberOfLines={1}>
              {name}
            </Text>
            <Text style={styles.typeLabel}>{LINE_TYPE_LABELS[type] || type}</Text>
          </View>

          <Text style={styles.terminus} numberOfLines={1}>
            {terminus.from} ↔ {terminus.to}
          </Text>

          <Text style={styles.meta} numberOfLines={1}>
            Toutes les {frequencyMin} min · {lengthKm} km
          </Text>
        </View>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          isFavorite ? `Retirer la ligne ${code} des favoris` : `Ajouter la ligne ${code} aux favoris`
        }
        accessibilityState={{ selected: isFavorite }}
        hitSlop={8}
        onPress={handleToggleFavorite}
        style={styles.favoriteButton}
      >
        <Ionicons
          name={isFavorite ? 'star' : 'star-outline'}
          size={22}
          color={isFavorite ? colors.warning : colors.textSecondary}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  mainAction: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  cardPressed: {
    opacity: 0.9,
  },
  badge: {
    minWidth: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
    paddingHorizontal: spacing.xs,
  },
  badgeText: {
    ...typography.h3,
    color: colors.surface,
  },
  content: {
    flex: 1,
    gap: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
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
    ...typography.body,
    color: colors.textSecondary,
  },
  meta: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  favoriteButton: {
    padding: spacing.xs,
  },
});

export default memo(LineCard);
