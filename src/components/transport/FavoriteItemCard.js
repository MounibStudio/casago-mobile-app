import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getLineById, LINE_TYPE_LABELS } from '../../data/casablancaLines';
import { colors, radius, spacing, typography } from '../../theme';

/**
 * Carte d'un favori : trajet, ligne ou arrêt (TP2 : props ; TP4 : memo).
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
    ? [favorite.distanceText, favorite.durationText].filter(Boolean).join(' · ') || 'Trajet enregistré'
    : isLine
      ? line ? `${line.terminus.from} ↔ ${line.terminus.to}` : 'Ligne indisponible'
      : `Arrêt · Ligne ${favorite.lineId}${line ? ` · ${line.terminus.to}` : ''}`;

  const badgeColor = line?.color || colors.primary;
  const badgeTextColor = String(badgeColor).toLowerCase() === '#f59e0b' ? colors.text : colors.onPrimary;

  return (
    <View style={styles.card}>
      <Pressable style={styles.main} onPress={() => onPress?.(favorite)}>
        {isRoute ? (
          <View style={styles.routeIcon}>
            <Ionicons name="navigate" size={22} color={colors.onPrimary} />
          </View>
        ) : (
          <View style={[styles.badge, { backgroundColor: badgeColor }]}>
            <Text style={[styles.badgeText, { color: badgeTextColor }]}>{favorite.lineId}</Text>
          </View>
        )}

        <View style={styles.content}>
          <View style={styles.titleRow}>
            <Text style={styles.title} numberOfLines={1}>{title}</Text>
            <Text style={styles.typeLabel}>{isRoute ? 'Trajet' : isLine ? 'Ligne' : 'Arrêt'}</Text>
          </View>

          <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text>

          {isLine && line ? (
            <Text style={styles.meta} numberOfLines={1}>
              {LINE_TYPE_LABELS[line.type] || line.type} · toutes les {line.frequencyMin} min
            </Text>
          ) : null}
        </View>
      </Pressable>

      <Pressable style={styles.removeButton} onPress={() => onRemove?.(id)}>
        <Ionicons name="trash-outline" size={20} color={colors.error} />
      </Pressable>
    </View>
  );
}

export default memo(FavoriteItemCard);

// Tous les styles regroupés en bas du fichier
const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  routeIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    minWidth: 44,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
    alignItems: 'center',
  },
  badgeText: { ...typography.label, fontWeight: '800' },
  content: { flex: 1, gap: 2 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.xs },
  title: { ...typography.bodyMedium, color: colors.text, flex: 1 },
  typeLabel: { ...typography.caption, color: colors.primary, fontWeight: '700' },
  subtitle: { ...typography.caption, color: colors.textSecondary },
  meta: { ...typography.caption, color: colors.textSecondary },
  removeButton: { padding: spacing.xs },
});
