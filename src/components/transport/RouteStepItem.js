import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '../../theme';

const NODE_SIZE = 32;

/** Icône par mode de transport (les étapes OpenRouteService sont toutes à pied). */
const MODE_ICONS = { walking: 'walk', taxi: 'car', tramway: 'train', busway: 'bus', bus: 'bus' };

/** Types d'instruction ORS qui sont un virage : une flèche vers le haut, tournée de N degrés. */
const TURN_ANGLES = { 0: -90, 1: 90, 2: -135, 3: 135, 4: -45, 5: 45, 6: 0, 12: -30, 13: 30 };

/** Autres types ORS : rond-point (7, 8), demi-tour (9), arrivée (10). Départ (11) = icône du mode. */
const FIXED_ICONS = { 7: 'sync', 8: 'sync', 9: 'arrow-undo', 10: 'flag' };

function getIcon(type, mode) {
  if (type in TURN_ANGLES) {
    return { name: 'arrow-up', angle: TURN_ANGLES[type] };
  }
  return { name: FIXED_ICONS[type] ?? MODE_ICONS[mode] ?? 'walk', angle: 0 };
}

/**
 * Une étape d'itinéraire dans une timeline verticale.
 *
 * @param {{ instruction: string, type?: number, distanceMeters?: number,
 *   distanceText?: string, durationText?: string }} step Étape renvoyée par `getRoute` (#11)
 * @param {boolean} [isLast] Dernière étape : pas de trait vers le bas, nœud vert
 * @param {'walking'|'tramway'|'busway'|'bus'} [mode] Mode de l'étape (icône par défaut)
 */
function RouteStepItem({ step, isLast = false, mode = 'walking' }) {
  const icon = getIcon(step.type, mode);
  const color = isLast ? colors.success : colors.primary;
  // L'étape d'arrivée a une distance de 0 : rien à afficher.
  const meta =
    step.distanceMeters > 0
      ? [step.distanceText, step.durationText].filter(Boolean).join(' · ')
      : '';

  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={meta ? `${step.instruction}. ${meta}` : step.instruction}
    >
      <View style={styles.rail}>
        <View style={[styles.node, { backgroundColor: color }]}>
          <Ionicons
            name={icon.name}
            size={18}
            color={colors.onPrimary}
            style={{ transform: [{ rotate: `${icon.angle}deg` }] }}
          />
        </View>
        {!isLast && <View style={styles.line} />}
      </View>

      <View style={[styles.content, !isLast && styles.contentSpaced]}>
        <Text style={styles.instruction}>{step.instruction}</Text>
        {meta ? <Text style={styles.meta}>{meta}</Text> : null}
      </View>
    </View>
  );
}

export default memo(RouteStepItem);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
  rail: {
    width: NODE_SIZE,
    alignItems: 'center',
  },
  node: {
    width: NODE_SIZE,
    height: NODE_SIZE,
    borderRadius: NODE_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  line: {
    flex: 1,
    width: 2,
    marginVertical: spacing.xxs,
    backgroundColor: colors.border,
  },
  content: {
    flex: 1,
    marginLeft: spacing.ms,
    paddingTop: spacing.xs,
  },
  contentSpaced: {
    paddingBottom: spacing.md,
  },
  instruction: {
    ...typography.bodyMedium,
    color: colors.text,
  },
  meta: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xxs,
  },
});
