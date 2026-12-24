import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatDuration } from '../../utils/formatters';
import { colors, radius, spacing, typography } from '../../theme';

const MODES = {
  walking: { label: 'À pied', icon: 'walk', color: colors.transport.WALK },
  taxi: { label: 'Petit Taxi', icon: 'car', color: colors.error },
  tramway: { label: 'Tramway', icon: 'train', color: colors.transport.tramway },
  busway: { label: 'Busway', icon: 'bus', color: colors.transport.busway },
  bus: { label: 'Bus', icon: 'bus', color: colors.transport.bus },
};

/**
 * Carte d'un trajet du comparateur : mode, durée, prix et badges (TP2 : props).
 * La durée affichée tient compte du trafic (voir rushHourEngine).
 */
export default function TripOptionCard({ option, isRushHour, selected, onPress }) {
  const mode = MODES[option.mode];
  const title = option.lineId ? `${mode.label} ${option.lineId}` : mode.label;
  const duration = formatDuration(option.adjustedDurationSeconds);
  const showRushHour = isRushHour && option.mode !== 'walking';

  return (
    <Pressable
      style={[styles.card, selected && styles.selected]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`${title}, ${duration}, ${option.costText}`}
    >
      <View style={styles.row}>
        <Ionicons name={mode.icon} size={26} color={mode.color} />
        <View style={styles.info}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.distance}>{option.distanceText}</Text>
        </View>
        <View style={styles.numbers}>
          <Text style={styles.duration}>{duration}</Text>
          <Text style={styles.cost}>{option.costText}</Text>
        </View>
      </View>

      {showRushHour ? <Text style={styles.rushHour}>Heure de pointe</Text> : null}

      {option.badges.map((badge) => (
        <View key={badge.type} style={styles.badge}>
          <Text style={styles.badgeLabel}>{badge.label}</Text>
          <Text style={styles.badgeText}>{badge.explanation}</Text>
        </View>
      ))}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  selected: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
  },
  info: {
    flex: 1,
  },
  title: {
    ...typography.bodyMedium,
    color: colors.text,
  },
  distance: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  numbers: {
    alignItems: 'flex-end',
  },
  duration: {
    ...typography.h3,
    color: colors.text,
  },
  cost: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
  },
  rushHour: {
    ...typography.caption,
    color: colors.warningDark,
  },
  badge: {
    backgroundColor: colors.successLight,
    borderRadius: radius.md,
    padding: spacing.sm,
  },
  badgeLabel: {
    ...typography.label,
    color: colors.text,
  },
  badgeText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
