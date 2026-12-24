import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '../../theme';

const NODE_SIZE = 32;

// Icône par mode de transport
const MODE_ICONS = { walking: 'walk', taxi: 'car', tramway: 'train', busway: 'bus', bus: 'bus' };

// OpenRouteService donne un numéro à chaque type d'instruction (0 = à gauche, 1 = à droite...).
// Pour un virage, on tourne une flèche vers le haut du nombre de degrés indiqué ici.
const TURN_ANGLES = { 0: -90, 1: 90, 2: -135, 3: 135, 4: -45, 5: 45, 6: 0, 12: -30, 13: 30 };

// Autres numéros : rond-point (7, 8), demi-tour (9), arrivée (10)
const FIXED_ICONS = { 7: 'sync', 8: 'sync', 9: 'arrow-undo', 10: 'flag' };

/** Choisit l'icône : flèche tournée, icône spéciale, sinon icône du mode de transport. */
function getIcon(type, mode) {
  if (type in TURN_ANGLES) {
    return { name: 'arrow-up', angle: TURN_ANGLES[type] };
  }
  return { name: FIXED_ICONS[type] ?? MODE_ICONS[mode] ?? 'walk', angle: 0 };
}

/**
 * Une étape de la feuille de route : icône, instruction, distance et durée.
 * La dernière étape est verte et n'a pas de trait vers le bas.
 * memo (TP4 partie 7) évite de redessiner les étapes qui n'ont pas changé.
 */
function RouteStepItem({ step, isLast, mode = 'walking' }) {
  const icon = getIcon(step.type, mode);
  const color = isLast ? colors.success : colors.primary;
  // L'étape d'arrivée a une distance de 0 : rien à afficher.
  // Un ancien favori peut ne pas avoir tous les textes : filter(Boolean) retire ceux qui manquent
  const details = [step.distanceText, step.durationText].filter(Boolean).join(' · ');
  const meta = step.distanceMeters > 0 ? details : '';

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
