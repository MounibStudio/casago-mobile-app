import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import RouteMapCard from '../../components/transport/RouteMapCard';
import RouteStepItem from '../../components/transport/RouteStepItem';
import TripOptionCard from '../../components/transport/TripOptionCard';
import { useFavorites } from '../../context/FavoritesContext';
import { useWeather } from '../../context/WeatherContext';
import { casablancaLines, getLineById, LINE_TYPE_LABELS } from '../../data/casablancaLines';
import { findNearestStop } from '../../data/stopCoordinates';
import { getItem } from '../../services/storageService';
import { STORAGE_KEYS } from '../../utils/constants';
import { normalizePreferences } from '../../utils/locationHelpers';
import { formatDistance, normalizeText } from '../../utils/formatters';
import { getRecommendation } from '../../utils/recommendationEngine';
import { getRushHour, rankTripOptions } from '../../utils/rushHourEngine';
import { colors, radius, spacing, typography } from '../../theme';

const CRITERIA = [
  { id: 'Pertinent', label: 'Plus pertinent' },
  { id: 'Moins cher', label: 'Moins cher' },
  { id: 'Plus rapide', label: 'Plus rapide' },
];

/** Garde seulement les trajets qui respectent les filtres choisis. */
function filterOptions(options, { maxBudget, hideLongWalk, hideTaxi }) {
  return options.filter((option) => {
    const price = option.costDh.max ?? option.costDh; // le taxi a un prix min et max
    if (maxBudget !== '' && price > Number(maxBudget)) return false;
    if (hideLongWalk && option.mode === 'walking' && option.distanceMeters > 2000) return false;
    if (hideTaxi && option.mode === 'taxi') return false;
    return true;
  });
}

/** Décrit l'arrêt le plus proche d'un lieu, ou à défaut les lignes qui portent ce nom. */
function getStopText(place) {
  const nearest = findNearestStop(place.latitude, place.longitude);
  if (nearest) {
    return `${place.label} : ${nearest.stopName} (${nearest.lineId}) à ${formatDistance(nearest.distanceMeters)}`;
  }

  const name = normalizeText(place.label);
  const lines = casablancaLines.filter((line) => line.stops.some((stop) => normalizeText(stop) === name));
  if (lines.length > 0) return `${place.label} : ${lines.map((line) => line.code).join(', ')}`;
  return `${place.label} : aucun arrêt proche`;
}

// Bouton de filtre ou de tri (TP2 : props)
function Chip({ label, active, onPress }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

// Fiche locale d'une ligne ou d'un arrêt favori (sans appel réseau)
function OfflineLineDetails({ line, stopName }) {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {stopName ? (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Arrêt sélectionné</Text>
          <Text style={styles.title}>{stopName}</Text>
        </View>
      ) : null}

      <View style={styles.card}>
        <Text style={styles.title}>{line.name}</Text>
        <Text style={styles.summary}>
          {LINE_TYPE_LABELS[line.type] || line.type} · toutes les {line.frequencyMin} min · {line.lengthKm} km
        </Text>
        <Text style={styles.bodyText}>{line.terminus.from} ↔ {line.terminus.to}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Arrêts principaux</Text>
        {line.stops.map((stop, index) => {
          const isSelected = Boolean(stopName) && normalizeText(stop) === normalizeText(stopName);
          return (
            <Text key={`${stop}-${index}`} style={[styles.stopLine, isSelected && styles.stopSelected]}>
              {index + 1}. {stop}
            </Text>
          );
        })}
      </View>
    </ScrollView>
  );
}

/**
 * Écran Détails du trajet : carte, comparateur multi-modes, filtres et étapes (TP3 + TP4).
 */
export default function RouteDetailsScreen({ route: navRoute, navigation }) {
  // Trois façons d'arriver ici : une recherche, un trajet favori ou une ligne (TP3 : route.params)
  const params = navRoute.params ?? {};
  const route = params.favoriteRoute ?? params.route;
  const { weather, isOffline, isOfflineFallback } = useWeather();
  const { isRouteFavorite, toggleRouteFavorite } = useFavorites();

  const [selectedMode, setSelectedMode] = useState(null); // trajet touché par l'utilisateur
  const [criterion, setCriterion] = useState('Pertinent');
  const [maxBudget, setMaxBudget] = useState('');
  const [hideLongWalk, setHideLongWalk] = useState(false);
  const [hideTaxi, setHideTaxi] = useState(false);

  // Charge le critère de tri préféré depuis AsyncStorage (TP4 + TP6)
  useEffect(() => {
    const loadCriterion = async () => {
      const saved = await getItem(STORAGE_KEYS.PREFERENCES);
      setCriterion(normalizePreferences(saved).criterion);
    };
    loadCriterion();
  }, []);

  // Met à jour le titre de l'en-tête si fourni en paramètre (TP3)
  useEffect(() => {
    if (params.title) navigation.setOptions({ title: params.title });
  }, [navigation, params.title]);

  // Pas de trajet : on affiche la fiche de la ligne, disponible hors-ligne
  if (!route?.from || !route?.to) {
    const line = getLineById(params.lineId);
    if (line) return <OfflineLineDetails line={line} stopName={params.stopName} />;

    return (
      <View style={[styles.screen, styles.empty]}>
        <Text style={styles.title}>{params.title || 'Détails du trajet'}</Text>
        <Text style={styles.muted}>Aucun itinéraire à afficher.</Text>
      </View>
    );
  }

  const advice = Number.isFinite(route.distanceMeters)
    ? getRecommendation(weather, route.distanceMeters / 1000, { isOffline: isOffline || isOfflineFallback })
    : null;

  // Filtrer, puis classer les trajets (ces calculs sont refaits à chaque changement de filtre)
  const rushHour = getRushHour();
  const allOptions = params.options ?? [];
  const filteredOptions = filterOptions(allOptions, { maxBudget, hideLongWalk, hideTaxi });
  const options = rankTripOptions(filteredOptions, { weather, rushHour, preferredCriterion: criterion });
  // Trajet affiché sur la carte : celui touché, sinon le premier du classement
  const trip = options.find((option) => option.mode === selectedMode) ?? options[0] ?? route;
  const steps = trip.steps ?? [];
  const isFavorite = isRouteFavorite(route);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {/* En-tête trajet + bouton favori */}
      <View style={styles.card}>
        <View style={styles.titleRow}>
          <Text style={[styles.title, styles.titleText]}>{route.from.label} → {route.to.label}</Text>
          <Pressable onPress={() => toggleRouteFavorite(route)}>
            <Ionicons name={isFavorite ? 'star' : 'star-outline'} size={26} color={isFavorite ? colors.warning : colors.textSecondary} />
          </Pressable>
        </View>
        <Text style={styles.summary}>
          {[route.distanceText, route.durationText && `${route.durationText} à pied`].filter(Boolean).join(' · ')}
        </Text>
      </View>

      {/* Conseil météo */}
      {advice ? (
        <View style={styles.advice}>
          <Ionicons name="partly-sunny-outline" size={22} color={colors.warningDark} />
          <View style={styles.adviceText}>
            <Text style={styles.adviceMode}>{advice.mode}</Text>
            <Text style={styles.muted}>{advice.message}</Text>
          </View>
        </View>
      ) : null}

      {/* Carte SVG du tracé */}
      <RouteMapCard
        geometry={trip.geometry}
        from={route.from}
        to={route.to}
        stations={trip.stations}
        mode={trip.mode}
        isOffline={isOffline}
      />

      {/* Comparateur multi-modes */}
      {allOptions.length > 0 ? (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Comparer les trajets</Text>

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
            />
            <Chip label="Sans marche > 2 km" active={hideLongWalk} onPress={() => setHideLongWalk(!hideLongWalk)} />
            <Chip label="Sans Petit Taxi" active={hideTaxi} onPress={() => setHideTaxi(!hideTaxi)} />
          </View>

          {options.length === 0 ? <Text style={styles.muted}>Aucun trajet ne correspond à vos filtres.</Text> : null}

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
        </View>
      ) : null}

      {/* Arrêts proches */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Arrêts du réseau</Text>
        <Text style={styles.stopLine}>{getStopText(route.from)}</Text>
        <Text style={styles.stopLine}>{getStopText(route.to)}</Text>
      </View>

      {/* Feuille de route */}
      {steps.length > 0 ? (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Feuille de route</Text>
          {steps.map((step, index) => (
            <RouteStepItem key={index} step={step} mode={step.mode ?? trip.mode} isLast={index === steps.length - 1} />
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
}

// Tous les styles regroupés en bas du fichier
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, paddingBottom: spacing.xxl, gap: spacing.md },
  empty: { alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.xs,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  titleText: { flex: 1 },
  title: { ...typography.h2, color: colors.text },
  sectionTitle: { ...typography.h3, color: colors.text, marginBottom: spacing.xs },
  summary: { ...typography.body, color: colors.primary, fontWeight: '600' },
  bodyText: { ...typography.body, color: colors.text },
  muted: { ...typography.body, color: colors.textSecondary },
  advice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.warningLight,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  adviceText: { flex: 1 },
  adviceMode: { ...typography.bodyMedium, color: colors.warningDark, fontWeight: '700' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.xs, marginBottom: spacing.xs },
  chip: { paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: radius.full, borderWidth: 1, borderColor: colors.border },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { ...typography.caption, color: colors.text, fontWeight: '600' },
  chipTextActive: { color: colors.onPrimary },
  budget: {
    ...typography.caption,
    width: 135,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.text,
  },
  options: { gap: spacing.sm, marginTop: spacing.xs },
  stopLine: { ...typography.body, color: colors.textSecondary, paddingVertical: 2 },
  stopSelected: { color: colors.primary, fontWeight: '700' },
});
