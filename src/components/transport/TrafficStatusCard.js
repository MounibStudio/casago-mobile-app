import React, { useEffect, useState } from 'react';

import {
  AppState,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { getRushHour } from '../../utils/rushHourEngine';

import {
  colors,
  radius,
  spacing,
  typography,
} from '../../theme';

const WEATHER_ADVICE = {
  R1: 'Forte pluie : privilégiez un transport couvert.',

  R2: 'Pluie : limitez les déplacements à pied.',

  R3: 'Forte chaleur : privilégiez un transport abrité.',

  R4: 'Vent fort : choisissez un transport couvert.',

  R5: 'Météo favorable pour les courts trajets à pied.',

  R7: 'Temps frais : privilégiez un transport en commun.',

  R8: 'Conseil météo basé sur les données disponibles hors-ligne.',
};

/**
 * Indicateur de trafic estimé à Casablanca.
 *
 * Fonctionne également hors-ligne :
 * aucune API de trafic externe nécessaire.
 */
export default function TrafficStatusCard({
  recommendation,
}) {
  const [traffic, setTraffic] = useState(
    () => getRushHour()
  );

  useEffect(() => {
    const updateTraffic = () => {
      setTraffic(getRushHour());
    };

    // Actualisation automatique toutes les 30 secondes.
    const timer = setInterval(
      updateTraffic,
      30000
    );

    // Actualisation lorsque l'application revient
    // au premier plan.
    const subscription =
      AppState.addEventListener(
        'change',
        (state) => {
          if (state === 'active') {
            updateTraffic();
          }
        }
      );

    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, []);

  const isRushHour = traffic.isRushHour;

  const isUnknown =
    traffic.label === 'Trafic indéterminé';

  const statusColor = isUnknown
    ? colors.textSecondary
    : isRushHour
      ? colors.warningDark
      : colors.success;

  const statusBackground = isUnknown
    ? colors.surfaceMuted
    : isRushHour
      ? colors.warningLight
      : colors.successLight;

  const weatherAdvice =
    WEATHER_ADVICE[recommendation?.rule];

  return (
    <View
      style={styles.card}
      accessibilityLiveRegion="polite"
    >
      <View style={styles.header}>
        <View
          style={[
            styles.iconContainer,
            {
              backgroundColor:
                statusBackground,
            },
          ]}
        >
          <Ionicons
            name="speedometer-outline"
            size={25}
            color={statusColor}
          />
        </View>

        <View style={styles.heading}>
          <Text style={styles.title}>
            Trafic Casablanca
          </Text>

          <Text style={styles.subtitle}>
            Estimation horaire
          </Text>
        </View>

        <View
          style={[
            styles.badge,
            {
              backgroundColor:
                statusBackground,
            },
          ]}
        >
          <View
            style={[
              styles.dot,
              {
                backgroundColor:
                  statusColor,
              },
            ]}
          />

          <Text
            style={[
              styles.badgeText,
              {
                color: statusColor,
              },
            ]}
          >
            {traffic.label}
          </Text>
        </View>
      </View>

      <View style={styles.divider} />

      <Text style={styles.advice}>
        {traffic.advice}
      </Text>

      {weatherAdvice ? (
        <View style={styles.weatherRow}>
          <Ionicons
            name="partly-sunny-outline"
            size={19}
            color={colors.primary}
          />

          <Text style={styles.weatherText}>
            {weatherAdvice}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.ms,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },

  iconContainer: {
    width: 46,
    height: 46,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },

  heading: {
    flex: 1,
    minWidth: 110,
  },

  title: {
    ...typography.h3,
    color: colors.text,
    fontSize: 16,
  },

  subtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },

  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
  },

  dot: {
    width: 7,
    height: 7,
    borderRadius: radius.full,
  },

  badgeText: {
    ...typography.label,
    fontSize: 12,
  },

  divider: {
    height: 1,
    backgroundColor: colors.divider,
  },

  advice: {
    ...typography.body,
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 21,
  },

  weatherRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },

  weatherText: {
    ...typography.caption,
    color: colors.primary,
    flex: 1,
  },
});