import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import {
  colors,
  radius,
  spacing,
  typography,
} from '../../theme';

import {
  formatTemperature,
  formatWindSpeed,
} from '../../utils/formatters';

// Présentation visuelle selon la règle de recommandation.
const RULE_STYLES = {
  R1: {
    color: colors.error,
    background: colors.errorLight,
    icon: 'thunderstorm-outline',
  },
  R2: {
    color: colors.warningDark,
    background: colors.warningLight,
    icon: 'rainy-outline',
  },
  R3: {
    color: colors.warningDark,
    background: colors.warningLight,
    icon: 'sunny-outline',
  },
  R4: {
    color: colors.warningDark,
    background: colors.warningLight,
    icon: 'flag-outline',
  },
  R5: {
    color: colors.success,
    background: colors.successLight,
    icon: 'walk-outline',
  },
  R6: {
    color: colors.success,
    background: colors.successLight,
    icon: 'bus-outline',
  },
  R7: {
    color: colors.primary,
    background: colors.primaryLight,
    icon: 'thermometer-outline',
  },
  R8: {
    color: colors.offline,
    background: colors.surfaceMuted,
    icon: 'cloud-offline-outline',
  },
  DEFAULT: {
    color: colors.primary,
    background: colors.primaryLight,
    icon: 'information-circle-outline',
  },
};

// Description des conditions météo selon les codes WMO.
function getWeatherPresentation(code) {
  if (code === 0) {
    return {
      label: 'Ciel dégagé',
      icon: 'sunny-outline',
    };
  }

  if ([1, 2].includes(code)) {
    return {
      label: 'Partiellement nuageux',
      icon: 'partly-sunny-outline',
    };
  }

  if (code === 3) {
    return {
      label: 'Ciel couvert',
      icon: 'cloudy-outline',
    };
  }

  if ([45, 48].includes(code)) {
    return {
      label: 'Brouillard',
      icon: 'cloud-outline',
    };
  }

  if ([51, 53, 55, 56, 57].includes(code)) {
    return {
      label: 'Bruine',
      icon: 'rainy-outline',
    };
  }

  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
    return {
      label: 'Pluie',
      icon: 'rainy-outline',
    };
  }

  if ([71, 73, 75, 77, 85, 86].includes(code)) {
    return {
      label: 'Neige',
      icon: 'snow-outline',
    };
  }

  if ([95, 96, 99].includes(code)) {
    return {
      label: 'Orage',
      icon: 'thunderstorm-outline',
    };
  }

  return {
    label: 'Conditions non précisées',
    icon: 'cloud-outline',
  };
}

function formatPrecipitation(value) {
  if (!Number.isFinite(value) || value < 0) {
    return '--';
  }

  return `${value.toLocaleString('fr-FR', {
    maximumFractionDigits: 2,
  })} mm/h`;
}

// Open-Meteo fournit déjà l'heure locale de Casablanca.
function formatWeatherTime(time) {
  if (typeof time !== 'string') {
    return null;
  }

  const match = time.match(
    /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/
  );

  if (!match) {
    return null;
  }

  const [, year, month, day, hour, minute] = match;

  return `${day}/${month}/${year} à ${hour}:${minute}`;
}

function WeatherMetric({ icon, label, value }) {
  return (
    <View style={styles.metric}>
      <Ionicons
        name={icon}
        size={19}
        color={colors.onDeepMuted}
      />

      <Text style={styles.metricLabel}>
        {label}
      </Text>

      <Text style={styles.metricValue}>
        {value}
      </Text>
    </View>
  );
}

/**
 * Carte météo et conseil mobilité de CasaGo.
 *
 * Ce composant ne réalise aucun appel HTTP :
 * les données sont fournies par WeatherContext.
 */
function WeatherRecommendationCard({
  weather,
  recommendation,
  isOfflineFallback = false,
}) {
  const presentation = getWeatherPresentation(
    weather?.weatherCode
  );

  const ruleStyle =
    RULE_STYLES[recommendation?.rule] ||
    RULE_STYLES.DEFAULT;

  const weatherTime = formatWeatherTime(
    weather?.time
  );

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[colors.deep, colors.deepRaised]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.weatherCard}
      >
        <View style={styles.header}>
          <View style={styles.location}>
            <Ionicons
              name="location-outline"
              size={17}
              color={colors.onDeepMuted}
            />

            <Text style={styles.locationText}>
              Casablanca
            </Text>
          </View>

          <View style={styles.status}>
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor:
                    weather && !isOfflineFallback
                      ? colors.onDeepSuccess
                      : colors.saffron,
                },
              ]}
            />

            <Text style={styles.statusText}>
              {!weather
                ? 'Indisponible'
                : isOfflineFallback
                  ? 'Enregistrée'
                  : 'Actuelle'}
            </Text>
          </View>
        </View>

        <View style={styles.weatherMain}>
          <View style={styles.temperatureBlock}>
            <Text style={styles.temperature}>
              {formatTemperature(weather?.temperature)}
            </Text>

            <Text style={styles.conditions}>
              {weather
                ? presentation.label
                : 'Météo indisponible'}
            </Text>
          </View>

          <Ionicons
            name={presentation.icon}
            size={62}
            color={colors.saffron}
          />
        </View>

        <View style={styles.metrics}>
          <WeatherMetric
            icon="thermometer-outline"
            label="Ressenti"
            value={formatTemperature(
              weather?.apparentTemperature
            )}
          />

          <WeatherMetric
            icon="water-outline"
            label="Pluie"
            value={formatPrecipitation(
              weather?.precipitation
            )}
          />

          <WeatherMetric
            icon="speedometer-outline"
            label="Vent"
            value={formatWindSpeed(weather?.windSpeed)}
          />
        </View>

        {weatherTime ? (
          <Text style={styles.updatedAt}>
            Données du {weatherTime}
          </Text>
        ) : null}
      </LinearGradient>

      {recommendation ? (
        <View
          style={[
            styles.recommendationCard,
            { backgroundColor: ruleStyle.background },
          ]}
        >
          <View style={styles.recommendationHeader}>
            <View style={styles.recommendationIcon}>
              <Ionicons
                name={ruleStyle.icon}
                size={23}
                color={ruleStyle.color}
              />
            </View>

            <Text
              style={[
                styles.recommendationLabel,
                { color: ruleStyle.color },
              ]}
            >
              Conseil mobilité
            </Text>
          </View>

          <Text
            style={[
              styles.recommendationMode,
              { color: ruleStyle.color },
            ]}
          >
            {recommendation.mode}
          </Text>

          <Text style={styles.recommendationMessage}>
            {recommendation.message}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.ms,
  },

  weatherCard: {
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.ml,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },

  location: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },

  locationText: {
    ...typography.bodyMedium,
    color: colors.onPrimary,
  },

  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.glassBg,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },

  statusText: {
    ...typography.caption,
    color: colors.onDeepMuted,
  },

  weatherMain: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },

  temperatureBlock: {
    flex: 1,
    minWidth: 0,
  },

  temperature: {
    fontSize: 44,
    fontWeight: '800',
    letterSpacing: -1.5,
    color: colors.onPrimary,
  },

  conditions: {
    ...typography.bodyMedium,
    color: colors.onDeepMuted,
    marginTop: spacing.xs,
  },

  metrics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.glassBorder,
  },

  metric: {
    flexGrow: 1,
    flexBasis: 80,
    alignItems: 'center',
    gap: spacing.xs,
  },

  metricLabel: {
    ...typography.caption,
    color: colors.onDeepMuted,
    textAlign: 'center',
  },

  metricValue: {
    ...typography.label,
    color: colors.onPrimary,
    textAlign: 'center',
  },

  updatedAt: {
    ...typography.caption,
    color: colors.onDeepMuted,
  },

  recommendationCard: {
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.sm,
  },

  recommendationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },

  recommendationIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  recommendationLabel: {
    ...typography.label,
  },

  recommendationMode: {
    ...typography.h2,
  },

  recommendationMessage: {
    ...typography.body,
    color: colors.textSecondary,
  },
});

export default memo(WeatherRecommendationCard);