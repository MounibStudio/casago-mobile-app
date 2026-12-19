import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { getLineById, LINE_TYPE_LABELS } from '../../data/casablancaLines';
import { colors, radius, spacing, typography } from '../../theme';

function badgeTextColor(hex) {
  return String(hex).toLowerCase() === '#f59e0b' ? colors.text : colors.onPrimary;
}

/**
 * Carte d'un favori : trajet complet ou ligne/arret.
 *
 * @param {object} props
 * @param {object} props.favorite Favori du FavoritesContext, avec un `kind`
 *   ajoute par FavoritesScreen (`route`, `line` ou `stop`)
 * @param {(favorite: object) => void} [props.onPress]
 * @param {(id: string) => void} [props.onRemove]
 */
function FavoriteItemCard({ favorite, onPress, onRemove }) {
  const { kind, id } = favorite;
  const line = kind === 'route' ? null : getLineById(favorite.lineId);

  const isRoute = kind === 'route';
  const isLine = kind === 'line';

  const title = isRoute
    ? `${favorite.from?.label} → ${favorite.to?.label}`
    : isLine
      ? line?.name || `Ligne ${favorite.lineId}`
      : favorite.stopName;

  const subtitle = isRoute
    ? [favorite.distanceText, favorite.durationText].filter(Boolean).join(' · ') ||
      'Trajet enregistre'
    : isLine
      ? line
        ? `${line.terminus.from} ↔ ${line.terminus.to}`
        : 'Ligne indisponible'
      : `Arret · Ligne ${favorite.lineId}${line ? ` · ${line.terminus.to}` : ''}`;

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Ouvrir le favori : ${title}`}
        onPress={() => onPress?.(favorite)}
        style={({ pressed }) => [styles.mainAction, pressed && styles.pressed]}
      >
        {isRoute ? (
          <View style={styles.routeIcon}>
            <Ionicons name="navigate" size={24} color={colors.onPrimary} />
          </View>
        ) : (
          <View
            style={[
              styles.badge,
              { backgroundColor: line?.color || colors.primary },
            ]}
          >
            <Text style={[styles.badgeText, { color: badgeTextColor(line?.color) }]}>
              {favorite.lineId}
            </Text>
          </View>
        )}

        <View style={styles.content}>
          <View style={styles.titleRow}>
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>

            {isRoute ? (
              <Text style={styles.typeLabel}>Trajet</Text>
            ) : (
              <Text style={styles.typeLabel}>
                {isLine ? 'Ligne' : 'Arret'}
              </Text>
            )}
          </View>

          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>

          {isLine && line ? (
            <Text style={styles.meta} numberOfLines={1}>
              {LINE_TYPE_LABELS[line.type] || line.type} · toutes les {line.frequencyMin} min
            </Text>
          ) : null}
        </View>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Retirer ${title} des favoris`}
        hitSlop={8}
        onPress={() => onRemove?.(id)}
        style={({ pressed }) => [styles.removeButton, pressed && styles.removePressed]}
      >
        <Ionicons name="trash-outline" size={20} color={colors.error} />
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

  pressed: {
    opacity: 0.8,
  },

  routeIcon: {
    width: 52,
    height: 52,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },

  badge: {
    minWidth: 52,
    minHeight: 52,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },

  badgeText: {
    ...typography.h3,
    fontWeight: '700',
  },

  content: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xxs,
  },

  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },

  title: {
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
    paddingVertical: spacing.xxs,
    overflow: 'hidden',
  },

  subtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },

  meta: {
    ...typography.caption,
    color: colors.textMuted,
  },

  removeButton: {
    minWidth: 44,
    minHeight: 44,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },

  removePressed: {
    backgroundColor: colors.errorLight,
  },
});

export default memo(FavoriteItemCard);
