import React, { useEffect, useLayoutEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import RouteMapCard from '../../components/transport/RouteMapCard';
import RouteStepItem from '../../components/transport/RouteStepItem';
import TripOptionCard from '../../components/transport/TripOptionCard';
import { useFavorites } from '../../context/FavoritesContext';
import { useWeather } from '../../context/WeatherContext';
import {
  casablancaLines,
  getLineById,
  LINE_TYPE_LABELS,
} from '../../data/casablancaLines';
import { findNearestStop } from '../../data/stopCoordinates';
import { getItem } from '../../services/storageService';
import { STORAGE_KEYS } from '../../utils/constants';
import { normalizePreferences } from '../../utils/locationHelpers';
import { formatDistance } from '../../utils/formatters';
import { getRecommendation } from '../../utils/recommendationEngine';
import { getRushHour, rankTripOptions } from '../../utils/rushHourEngine';
import { colors, radius, spacing, typography } from '../../theme';

const MODE_LABELS = { walking: 'Marche', ...LINE_TYPE_LABELS };
const MODE_ICONS = { walking: 'walk', tramway: 'train-outline', busway: 'bus-outline', bus: 'bus-outline' };
const MODE_COLORS = { walking: colors.transport.WALK, ...colors.transport };

const CRITERIA = [
  { id: 'Pertinent', label: 'Plus pertinent' },
  { id: 'Moins cher', label: 'Moins cher' },
  { id: 'Plus rapide', label: 'Plus rapide' },
];
const LONG_WALK_METERS = 2000;

/** Garde seulement les trajets qui respectent les filtres choisis. */
function filterOptions(options, { maxBudget, hideLongWalk, hideTaxi }) {
  return options.filter((option) => {
    const price = option.costDh.max ?? option.costDh;
    const isLongWalk = option.mode === 'walking' && option.distanceMeters > LONG_WALK_METERS;

    if (maxBudget !== '' && price > Number(maxBudget)) return false;
    if (hideLongWalk && isLongWalk) return false;
    if (hideTaxi && option.mode === 'taxi') return false;
    return true;
  });
}

/** Petit bouton de tri ou de filtre, bleu quand il est actif. */
function Chip({ label, active, onPress }) {
  return (
    <Pressable
      style={[styles.chip, active && styles.chipActive]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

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

/**
 * Fiche locale d'une ligne ou d'un arrêt favori, consultable hors-ligne.
 * Toutes les données viennent de `casablancaLines` : aucun appel réseau.
 */
function OfflineLineDetails({ line, stopName }) {
  const selectedIndex = stopName
    ? line.stops.findIndex((stop) => normalize(stop) === normalize(stopName))
    : -1;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {stopName ? (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Arrêt sélectionné</Text>
          <Text style={styles.title}>{stopName}</Text>
          <Text style={styles.muted}>
            {selectedIndex >= 0
              ? `Arrêt ${selectedIndex + 1} sur ${line.stops.length} arrêts principaux de la ligne ${line.code}.`
              : `Cet arrêt ne figure pas dans les arrêts principaux de la ligne ${line.code}.`}
          </Text>
        </View>
      ) : null}

      <View style={styles.card}>
        <View style={styles.lineHeader}>
          <View style={styles.lineBadge}>
            <Text style={styles.lineBadgeText}>{line.code}</Text>
          </View>
          <View style={styles.lineHeading}>
            <Text style={styles.title}>{line.name}</Text>
            <Text style={styles.summary}>
              {LINE_TYPE_LABELS[line.type] || line.type} · toutes les {line.frequencyMin} min
            </Text>
          </View>
        </View>
        <Text style={styles.lineTerminus}>
          {line.terminus.from} ↔ {line.terminus.to}
        </Text>
        <Text style={styles.note}>
          {line.lengthKm} km · {line.stationCount} stations
        </Text>
      </View>

      <Section title="Arrêts principaux">
        {line.stops.map((stop, index) => {
          const isSelected =
            Boolean(stopName) && normalize(stop) === normalize(stopName);

          return (
            <View
              key={`${stop}-${index}`}
              style={[styles.stopRow, isSelected && styles.stopRowSelected]}
            >
              <Text style={styles.stopIndex}>{index + 1}</Text>
              <Text style={[styles.stopLabel, isSelected && styles.stopLabelSelected]}>
                {stop}
              </Text>
            </View>
          );
        })}
      </Section>
    </ScrollView>
  );
}

export default function RouteDetailsScreen({ route: navRoute, navigation }) {
  const params = navRoute?.params ?? {};
  // Favori (FavoritesContext, #20) en priorité, sinon résultat d'une recherche (#22) : même format.
  const route = params.favoriteRoute ?? params.route;
  const { weather, isOffline, isOfflineFallback } = useWeather();
  const { isRouteFavorite, toggleRouteFavorite } = useFavorites();
  const [selectedMode, setSelectedMode] = useState(null);
  const [criterion, setCriterion] = useState('Pertinent');
  const [maxBudget, setMaxBudget] = useState('');
  const [hideLongWalk, setHideLongWalk] = useState(false);
  const [hideTaxi, setHideTaxi] = useState(false);

  // Au premier affichage, on prend le critère préféré choisi dans le Profil (#50).
  useEffect(() => {
    getItem(STORAGE_KEYS.PREFERENCES).then((saved) => {
      setCriterion(normalizePreferences(saved).criterion);
    });
  }, []);

  // Affiche le titre fourni (trajet ou ligne favorite) dans l'en-tête.
  useLayoutEffect(() => {
    if (params.title) {
      navigation?.setOptions({ title: params.title });
    }
  }, [navigation, params.title]);

  if (!route?.from || !route?.to) {
    const line = getLineById(params.lineId);

    if (line) {
      return <OfflineLineDetails line={line} stopName={params.stopName} />;
    }

    return (
      <View style={[styles.screen, styles.empty]}>
        <Text style={styles.title}>{params.title || 'Détails du trajet'}</Text>
        <Text style={styles.muted}>
          {params.lineId ? 'Cette ligne est indisponible hors-ligne.' : 'Aucun itinéraire à afficher.'}
        </Text>
      </View>
    );
  }

  // Les favoris migrés de l'ancien format peuvent ne pas avoir de distance : pas de conseil inventé.
  const hasDistance = Number.isFinite(route.distanceMeters);
  const advice = hasDistance
    ? getRecommendation(weather, route.distanceMeters / 1000, {
        isOffline: isOffline || isOfflineFallback,
      })
    : null;
   // Options classées (vide pour un favori), puis le trajet choisi : carte touchée, sinon la première.
  const rushHour = getRushHour();
  const allOptions = params.options ?? [];
  const filteredOptions = filterOptions(allOptions, { maxBudget, hideLongWalk, hideTaxi });
  const options = rankTripOptions(filteredOptions, {
    weather,
    rushHour,
    preferredCriterion: criterion,
  });
  const trip = options.find((option) => option.mode === selectedMode) ?? options[0] ?? route;
  const steps = trip.steps ?? [];
  const estimates = route.estimates ?? [];
  const isFavorite = isRouteFavorite(route);
  // Arrêt le plus proche par GPS (#43) ; repli sur le nom si le lieu ou les arrêts n'ont pas de coordonnées.
  const stopMatches = [route.from, route.to].map((place) => ({
    label: place.label,
    nearest: findNearestStop(place.latitude, place.longitude),
    lines: findLinesByStopName(place.label),
  }));

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <View style={styles.titleRow}>
          <Text style={[styles.title, styles.titleText]}>
            {route.from.label} → {route.to.label}
          </Text>
          {/* Sauvegarde le trajet complet (étapes comprises) dans @casago_favorites, via FavoritesContext. */}
          <Pressable
            style={styles.favoriteButton}
            onPress={() => toggleRouteFavorite(route)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityState={{ selected: isFavorite }}
            accessibilityLabel={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          >
            <Ionicons
              name={isFavorite ? 'star' : 'star-outline'}
              size={26}
              color={isFavorite ? colors.warning : colors.textSecondary}
            />
          </Pressable>
        </View>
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
      {/* Tracé géographique du trajet */}
      <RouteMapCard
        geometry={trip.geometry}
        from={route.from}
        to={route.to}
        stations={trip.stations}
        mode={trip.mode}
        isOffline={isOffline}
      />

      {allOptions.length > 0 ? (
        <Section title="Comparer les trajets">
          <View style={styles.chips}>
            {CRITERIA.map((item) => (
              <Chip
                key={item.id}
                label={item.label}
                active={criterion === item.id}
                onPress={() => {
                  setCriterion(item.id);
                  setSelectedMode(null);
                }}
              />
            ))}
          </View>

          <View style={styles.chips}>
            <TextInput
              style={styles.budget}
              value={maxBudget}
              onChangeText={(text) => setMaxBudget(text.replace(/[^0-9]/g, ''))}
              placeholder="Budget max (DH)"
              placeholderTextColor={colors.textSecondary}
              keyboardType="numeric"
              accessibilityLabel="Budget maximum en dirhams"
            />
            <Chip
              label="Sans marche > 2 km"
              active={hideLongWalk}
              onPress={() => setHideLongWalk(!hideLongWalk)}
            />
            <Chip label="Sans Petit Taxi" active={hideTaxi} onPress={() => setHideTaxi(!hideTaxi)} />
          </View>

          {options.length === 0 ? (
            <Text style={styles.muted}>Aucun trajet ne correspond à vos filtres.</Text>
          ) : null}

          <View style={styles.options}>
            {options.map((option) => (
              <TripOptionCard
                key={option.mode}
                option={option}
                isRushHour={rushHour.isRushHour}
                selected={option.mode === trip.mode}
                onPress={() => setSelectedMode(option.mode)}
              />
            ))}
          </View>
        </Section>

      ) : estimates.length > 0 ? (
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
        {stopMatches.map(({ label, nearest, lines }) => (
          <Text key={label} style={styles.stopLine}>
            <Text style={styles.stopName}>{label}</Text>
            {nearest
              ? ` : arrêt le plus proche ${nearest.stopName} (${nearest.lineId}, ${
                  LINE_TYPE_LABELS[getLineById(nearest.lineId)?.type] ?? ''
                }) à ${formatDistance(nearest.distanceMeters)}`
              : lines.length > 0
                ? ` : ${lines.map((line) => `${line.code} (${LINE_TYPE_LABELS[line.type]})`).join(', ')}`
                : ' : aucun arrêt de ce nom dans le réseau'}
          </Text>
        ))}
      </Section>

      {steps.length > 0 ? (
        <Section title="Feuille de route">
          {steps.map((step, index) => (
            <RouteStepItem
              key={index}
              step={step}
              mode={step.mode ?? trip.mode}
              isLast={index === steps.length - 1}
            />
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
  options: {
    gap: spacing.sm,
  },
    chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.ms,
  },
  chip: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: spacing.ms,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    ...typography.label,
    color: colors.text,
  },
  chipTextActive: {
    color: colors.onPrimary,
  },
  budget: {
    ...typography.label,
    width: 150,
    minHeight: 40,
    paddingHorizontal: spacing.ms,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.text,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  titleText: {
    flex: 1,
  },
  favoriteButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -spacing.xs,
    marginRight: -spacing.xs,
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
  lineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
  },
  lineHeading: {
    flex: 1,
    minWidth: 0,
  },
  lineBadge: {
    minWidth: 52,
    minHeight: 52,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
  },
  lineBadgeText: {
    ...typography.h3,
    fontWeight: '700',
    color: colors.primary,
  },
  lineTerminus: {
    ...typography.bodyMedium,
    color: colors.text,
    marginTop: spacing.md,
  },
  stopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.sm,
  },
  stopRowSelected: {
    backgroundColor: colors.successLight,
  },
  stopIndex: {
    ...typography.caption,
    color: colors.textMuted,
    minWidth: 24,
  },
  stopLabel: {
    ...typography.body,
    color: colors.text,
    flex: 1,
  },
  stopLabelSelected: {
    fontWeight: '700',
    color: colors.success,
  },
});
