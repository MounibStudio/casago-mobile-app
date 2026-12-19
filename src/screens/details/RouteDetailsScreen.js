import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import RouteStepItem from '../../components/transport/RouteStepItem';
import { useWeather } from '../../context/WeatherContext';
import { casablancaLines, LINE_TYPE_LABELS } from '../../data/casablancaLines';
import { getRecommendation } from '../../utils/recommendationEngine';
import { colors, radius, spacing, typography } from '../../theme';

const MODE_LABELS = { walking: 'Marche', ...LINE_TYPE_LABELS };
const MODE_ICONS = { walking: 'walk', tramway: 'train-outline', busway: 'bus-outline', bus: 'bus-outline' };
const MODE_COLORS = { walking: colors.transport.WALK, ...colors.transport };

const normalize = (text) =>
  String(text ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

/** Rapprochement local simple : lignes dont un arrêt porte exactement ce nom (accents ignorés). */
function findLinesByStopName(label) {
  const name = normalize(label);
  return casablancaLines.filter((line) => line.stops.some((stop) => normalize(stop) === name));
}

function Section({ title, children }) {
  return (
    <View style={styles.card}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

export default function RouteDetailsScreen({ route: navRoute }) {
  const params = navRoute?.params ?? {};
  // Favori (FavoritesContext, #20) en priorité, sinon résultat d'une recherche (#22) : même format.
  const route = params.favoriteRoute ?? params.route;
  const { weather } = useWeather();

  if (!route?.from || !route?.to) {
    return (
      <View style={[styles.screen, styles.empty]}>
        <Text style={styles.title}>{params.title || 'Détails du trajet'}</Text>
        <Text style={styles.muted}>Aucun itinéraire à afficher.</Text>
      </View>
    );
  }

  // Les favoris migrés de l'ancien format peuvent ne pas avoir de distance : pas de conseil inventé.
  const hasDistance = Number.isFinite(route.distanceMeters);
  const advice = hasDistance ? getRecommendation(weather, route.distanceMeters / 1000) : null;
  const steps = route.steps ?? [];
  const estimates = route.estimates ?? [];
  const stopMatches = [route.from, route.to].map((place) => ({
    label: place.label,
    lines: findLinesByStopName(place.label),
  }));

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.title}>
          {route.from.label} → {route.to.label}
        </Text>
        <Text style={styles.summary}>
          {[route.distanceText, route.durationText && `${route.durationText} à pied`]
            .filter(Boolean)
            .join(' · ')}
        </Text>
      </View>

      {advice ? (
        <View style={styles.advice} accessibilityRole="summary">
          <Ionicons name="partly-sunny-outline" size={22} color={colors.warningDark} />
          <View style={styles.adviceText}>
            <Text style={styles.adviceMode}>{advice.mode}</Text>
            <Text style={styles.adviceMessage}>{advice.message}</Text>
          </View>
        </View>
      ) : null}

      {estimates.length > 0 ? (
        <Section title="Durée estimée par mode">
          {estimates.map((estimate) => (
            <View key={estimate.mode} style={styles.row}>
              <Ionicons
                name={MODE_ICONS[estimate.mode] ?? 'walk'}
                size={20}
                color={MODE_COLORS[estimate.mode] ?? colors.textSecondary}
              />
              <Text style={styles.rowLabel}>{MODE_LABELS[estimate.mode] ?? estimate.mode}</Text>
              <Text style={styles.rowValue}>{estimate.durationText}</Text>
            </View>
          ))}
          <Text style={styles.note}>
            Transports en commun : estimation (vitesse moyenne et attente moyenne de la ligne).
          </Text>
        </Section>
      ) : null}

      <Section title="Arrêts du réseau">
        {stopMatches.map(({ label, lines }) => (
          <Text key={label} style={styles.stopLine}>
            <Text style={styles.stopName}>{label}</Text>
            {lines.length > 0
              ? ` : ${lines.map((line) => `${line.code} (${LINE_TYPE_LABELS[line.type]})`).join(', ')}`
              : ' : aucun arrêt de ce nom dans le réseau'}
          </Text>
        ))}
      </Section>

      {steps.length > 0 ? (
        <Section title="Étapes à pied">
          {steps.map((step, index) => (
            <RouteStepItem key={index} step={step} isLast={index === steps.length - 1} />
          ))}
        </Section>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  title: {
    ...typography.h2,
    color: colors.text,
  },
  summary: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  muted: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.sm,
  },
  advice: {
    flexDirection: 'row',
    gap: spacing.ms,
    backgroundColor: colors.warningLight,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  adviceText: {
    flex: 1,
  },
  adviceMode: {
    ...typography.label,
    color: colors.warningDark,
  },
  adviceMessage: {
    ...typography.body,
    color: colors.text,
    marginTop: spacing.xxs,
  },
  sectionTitle: {
    ...typography.label,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
    paddingVertical: spacing.xs,
  },
  rowLabel: {
    ...typography.body,
    color: colors.text,
    flex: 1,
  },
  rowValue: {
    ...typography.bodyMedium,
    color: colors.text,
  },
  note: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.sm,
  },
  stopLine: {
    ...typography.body,
    color: colors.text,
    paddingVertical: spacing.xxs,
  },
  stopName: {
    ...typography.bodyMedium,
  },
});
