import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getLineById, LINE_TYPE_LABELS } from '../../data/casablancaLines';
import { colors, radius, spacing, typography } from '../../theme';

/** Textes de la carte, selon que le favori est un trajet, une ligne ou un arrêt. */
function getTexts(favorite, line) {
  if (favorite.kind === 'route') {
    const details = [favorite.distanceText, favorite.durationText].filter(Boolean).join(' · ');
    return {
      type: 'Trajet',
      title: `${favorite.from?.label} → ${favorite.to?.label}`,
      subtitle: details || 'Trajet enregistré',
    };
  }
  if (favorite.kind === 'line') {
    return {
      type: 'Ligne',
      title: line?.name || `Ligne ${favorite.lineId}`,
      subtitle: line ? `${line.terminus.from} ↔ ${line.terminus.to}` : 'Ligne indisponible',
    };
  }
  return {
    type: 'Arrêt',
    title: favorite.stopName,
    subtitle: `Arrêt · Ligne ${favorite.lineId}${line ? ` · ${line.terminus.to}` : ''}`,
  };
}

/**
 * Carte d'un favori : trajet, ligne ou arrêt (TP2 : props).
 */
export default function FavoriteItemCard({ favorite, onPress, onRemove }) {
  const line = getLineById(favorite.lineId); // undefined pour un trajet
  const { type, title, subtitle } = getTexts(favorite, line);

  const badgeColor = line?.color || colors.primary;
  // Texte foncé sur le badge jaune, blanc sur les autres couleurs
  const badgeTextColor = badgeColor === colors.warning ? colors.text : colors.onPrimary;

  return (
    <View style={styles.card}>
      <Pressable style={styles.main} onPress={() => onPress(favorite)}>
        {favorite.kind === 'route' ? (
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
            <Text style={styles.typeLabel}>{type}</Text>
          </View>

          <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text>

          {favorite.kind === 'line' && line ? (
            <Text style={styles.meta} numberOfLines={1}>
              {LINE_TYPE_LABELS[line.type]} · toutes les {line.frequencyMin} min
            </Text>
          ) : null}
        </View>
      </Pressable>

      <Pressable style={styles.removeButton} onPress={() => onRemove(favorite.id)}>
        <Ionicons name="trash-outline" size={20} color={colors.error} />
      </Pressable>
    </View>
  );
}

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
