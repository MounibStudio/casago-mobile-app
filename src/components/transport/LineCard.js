import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LINE_TYPE_LABELS } from '../../data/casablancaLines';
import { colors, radius, spacing, typography } from '../../theme';

/**
 * Carte d'une ligne de transport avec bouton favori (TP2 : props ; TP4 : memo).
 */
function LineCard({ line, isFavorite = false, onPress, onToggleFavorite }) {
  const { id, code, name, type, color, terminus, frequencyMin, lengthKm } = line;
  const badgeColor = /^#[0-9a-f]{6}$/i.test(color) ? color : colors.primary;
  const textColor = badgeColor.toLowerCase() === '#f59e0b' ? colors.text : colors.onPrimary;

  return (
    <View style={styles.card}>
      <Pressable style={styles.main} onPress={() => onPress?.(line)}>
        <View style={[styles.badge, { backgroundColor: badgeColor }]}>
          <Text style={[styles.badgeText, { color: textColor }]}>{code}</Text>
        </View>

        <View style={styles.content}>
          <View style={styles.titleRow}>
            <Text style={styles.name}>{name}</Text>
            <Text style={styles.typeLabel}>{LINE_TYPE_LABELS[type] || type}</Text>
          </View>
          <Text style={styles.terminus}>{terminus.from} ↔ {terminus.to}</Text>
          <Text style={styles.meta}>Toutes les {frequencyMin} min · {lengthKm} km</Text>
        </View>
      </Pressable>

      <Pressable style={styles.starButton} onPress={() => onToggleFavorite?.(id)}>
        <Ionicons
          name={isFavorite ? 'star' : 'star-outline'}
          size={24}
          color={isFavorite ? colors.warning : colors.textSecondary}
        />
      </Pressable>
    </View>
  );
}

export default memo(LineCard);

// Tous les styles regroupés en bas du fichier
const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  badge: {
    minWidth: 52,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
    alignItems: 'center',
  },
  badgeText: { ...typography.label, fontWeight: '800' },
  content: { flex: 1, gap: 2 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.xs },
  name: { ...typography.bodyMedium, color: colors.text, flex: 1 },
  typeLabel: { ...typography.caption, color: colors.primary, fontWeight: '700' },
  terminus: { ...typography.caption, color: colors.text },
  meta: { ...typography.caption, color: colors.textSecondary },
  starButton: { padding: spacing.xs },
});
