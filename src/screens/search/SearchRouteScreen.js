import React, { useCallback, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { CustomButton, CustomInput, ErrorBanner } from '../../components/common';
import GpsLocationButton from '../../components/transport/GpsLocationButton';
import { casablancaLines, LINE_TYPE_LABELS } from '../../data/casablancaLines';
import { searchAddress } from '../../services/geocodingService';
import { getRoute, getTripOptions } from '../../services/routingService';
import { getItem, removeItem, setItem } from '../../services/storageService';
import { MAX_RECENT_SEARCHES, STORAGE_KEYS } from '../../utils/constants';
import { colors, radius, spacing, typography } from '../../theme';

const TYPE_ICONS = { tramway: 'train-outline', busway: 'bus-outline', bus: 'bus-outline' };

/** Arrêts uniques avec les types de transport qui les desservent (ex. Hay Tissir : tramway et bus). */
const STOPS = [
  ...casablancaLines.reduce((byName, line) => {
    for (const stop of line.stops) {
      const types = byName.get(stop) ?? [];

      if (!types.includes(line.type)) {
        types.push(line.type);
      }
      byName.set(stop, types);
    }
    return byName;
  }, new Map()),
].map(([label, types]) => ({ label, types }));
const EMPTY_FIELD = { text: '', place: null };
const MIN_LENGTH = 3; // comme geocodingService

/** Texte comparable : sans accents, en minuscules. */
const normalize = (text) =>
  text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

const isValidRecent = (item) => Boolean(item?.from?.label && item?.to?.label);

/** Suggestions locales (aucun appel réseau) : lieux des recherches récentes puis noms d'arrêts. */
function getSuggestions(text, recents) {
  const query = normalize(text);

  if (!query) {
    return [];
  }

  const places = recents.flatMap((item) =>
    isValidRecent(item) ? [item.from, item.to] : []
  );
  const candidates = [...places, ...STOPS];
  const seen = new Set();

  return candidates
    .filter(({ label }) => {
      const key = normalize(label);

      if (!key.includes(query) || seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    })
    .slice(0, 5);
}

function validate(from, to) {
  const check = (text, empty) => {
    if (!text.trim()) {
      return empty;
    }
    return text.trim().length < MIN_LENGTH ? `Au moins ${MIN_LENGTH} caractères.` : undefined;
  };

  const errors = {
    from: check(from, 'Saisissez un lieu de départ.'),
    to: check(to, "Saisissez un lieu d'arrivée."),
  };

  if (!errors.from && !errors.to && normalize(from) === normalize(to)) {
    errors.to = "L'arrivée doit être différente du départ.";
  }

  return errors;
}

/** Un lieu déjà connu (recherche récente) garde ses coordonnées ; sinon Nominatim, 1er résultat. */
async function resolvePlace({ text, place }) {
  if (place) {
    return place;
  }

  const label = text.trim();
  const [first] = await searchAddress(label);

  if (!first) {
    throw new Error(`Adresse introuvable : « ${label} ». Essayez avec le nom du quartier ou d'une rue.`);
  }

  return { label, latitude: first.latitude, longitude: first.longitude };
}

export default function SearchRouteScreen({ navigation }) {
  const [from, setFrom] = useState(EMPTY_FIELD);
  const [to, setTo] = useState(EMPTY_FIELD);
  const [activeField, setActiveField] = useState(null);
  const [recents, setRecents] = useState([]);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const toInputRef = useRef(null);

  const setField = { from: setFrom, to: setTo };

  // L'historique change quand on revient sur l'écran.
  useFocusEffect(
    useCallback(() => {
      let active = true;

      getItem(STORAGE_KEYS.RECENT_SEARCHES, []).then((saved) => {
        if (active) {
          setRecents(Array.isArray(saved) ? saved.filter(isValidRecent) : []);
        }
      });

      return () => {
        active = false;
      };
    }, [])
  );

  function changeText(field, text) {
    setField[field]({ text, place: null });
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function pickSuggestion(field, suggestion) {
    // Un lieu récent a des coordonnées ; un arrêt n'a que son nom (Nominatim à la validation).
    const place = 'latitude' in suggestion ? suggestion : null;

    setField[field]({ text: suggestion.label, place });
    setActiveField(null);

    if (field === 'from' && !to.text) {
      toInputRef.current?.focus();
    }
  }

  function swap() {
    setFrom(to);
    setTo(from);
    setErrors({});
    setError(null);
  }

  function selectGpsOrigin(place) {
    setFrom({ text: place.label, place });
    setErrors((current) => ({ ...current, from: undefined }));
    setError(null);
    setActiveField(null);
  }

  async function search(start = from, end = to) {
    if (loading) {
      return;
    }

    const formErrors = validate(start.text, end.text);
    setErrors(formErrors);

    if (formErrors.from || formErrors.to) {
      return;
    }

    setActiveField(null);
    setError(null);
    setLoading(true);

    try {
      const origin = await resolvePlace(start);
      const destination = await resolvePlace(end);
      const route = await getRoute(origin, destination);
      const options = await getTripOptions(origin, destination);

      const key = (item) => `${normalize(item.from.label)}>${normalize(item.to.label)}`;
      const entry = { from: origin, to: destination };
      const next = [entry, ...recents.filter((item) => key(item) !== key(entry))].slice(
        0,
        MAX_RECENT_SEARCHES
      );

      setRecents(next);
      await setItem(STORAGE_KEYS.RECENT_SEARCHES, next);

      // `route` : résultat de getRoute + from/to, le format lu par RouteDetails (et enregistré en favori).
      navigation.navigate('RouteDetails', {
        title: `${origin.label} → ${destination.label}`,
        route: { ...route, from: origin, to: destination },
        options,
      });
    } catch (searchError) {
      setError(searchError.message);
    } finally {
      setLoading(false);
    }
  }

  function searchRecent(item) {
    const start = { text: item.from.label, place: item.from };
    const end = { text: item.to.label, place: item.to };

    setFrom(start);
    setTo(end);
    search(start, end);
  }

  async function clearRecents() {
    setRecents([]);
    await removeItem(STORAGE_KEYS.RECENT_SEARCHES);
  }

  const activeText = activeField === 'from' ? from.text : activeField === 'to' ? to.text : '';
  const suggestions = activeField ? getSuggestions(activeText, recents) : [];

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.intro}>Où allez-vous à Casablanca ?</Text>

      <View style={styles.card}>
        <View style={styles.fields}>
          <CustomInput
            label="Départ"
            icon="radio-button-on"
            placeholder="Ex. Maârif, Twin Center, Ain Diab"
            value={from.text}
            onChangeText={(text) => changeText('from', text)}
            error={errors.from}
            onFocus={() => setActiveField('from')}
            returnKeyType="next"
            onSubmitEditing={() => toInputRef.current?.focus()}
            autoCapitalize="words"
            autoCorrect={false}
            containerStyle={styles.fromInput}
          />
          <View style={styles.gpsRow}>
            <GpsLocationButton disabled={loading} onSelectLocation={selectGpsOrigin} />
          </View>
          <CustomInput
            ref={toInputRef}
            label="Arrivée"
            icon="location"
            placeholder="Ex. Casa-Port, Morocco Mall"
            value={to.text}
            onChangeText={(text) => changeText('to', text)}
            error={errors.to}
            onFocus={() => setActiveField('to')}
            returnKeyType="search"
            onSubmitEditing={() => search()}
            autoCapitalize="words"
            autoCorrect={false}
          />
        </View>

        <Pressable
          style={styles.swap}
          onPress={swap}
          accessibilityRole="button"
          accessibilityLabel="Inverser le départ et l'arrivée"
        >
          <Ionicons name="swap-vertical" size={22} color={colors.primary} />
        </Pressable>
      </View>

      <ErrorBanner message={error} onRetry={() => search()} />

      <CustomButton
        title="Rechercher l'itinéraire"
        loading={loading}
        onPress={() => search()}
      />

      {suggestions.length > 0 ? (
        <View style={styles.list}>
          {suggestions.map((item) => {
            const isRecent = 'latitude' in item;
            const meta = isRecent
              ? 'Recherche récente'
              : item.types.map((type) => LINE_TYPE_LABELS[type]).join(' · ');

            return (
              <Pressable
                key={item.label}
                style={styles.row}
                onPress={() => pickSuggestion(activeField, item)}
                accessibilityRole="button"
                accessibilityLabel={`Choisir ${item.label}, ${meta}`}
              >
                <View style={styles.icons}>
                  {isRecent ? (
                    <Ionicons name="time-outline" size={20} color={colors.textSecondary} />
                  ) : (
                    item.types.map((type) => (
                      <Ionicons
                        key={type}
                        name={TYPE_ICONS[type]}
                        size={20}
                        color={colors.transport[type]}
                      />
                    ))
                  )}
                </View>
                <View style={styles.rowText}>
                  <Text style={styles.rowTitle}>{item.label}</Text>
                  <Text style={styles.rowMeta}>{meta}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      ) : recents.length > 0 ? (
        <View style={styles.list}>
          <View style={styles.listHeader}>
            <Text style={styles.listTitle}>Recherches récentes</Text>
            <Pressable
              onPress={clearRecents}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Effacer l'historique des recherches"
            >
              <Text style={styles.clear}>Effacer</Text>
            </Pressable>
          </View>

          {recents.map((item) => (
            <Pressable
              key={`${item.from.label}>${item.to.label}`}
              style={styles.row}
              onPress={() => searchRecent(item)}
              accessibilityRole="button"
              accessibilityLabel={`Relancer la recherche de ${item.from.label} vers ${item.to.label}`}
            >
              <Ionicons name="time-outline" size={20} color={colors.textSecondary} />
              <Text style={styles.rowTitle}>
                {item.from.label} → {item.to.label}
              </Text>
            </Pressable>
          ))}
        </View>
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
  },
  intro: {
    ...typography.h2,
    color: colors.text,
    marginBottom: spacing.md,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  fields: {
    flex: 1,
  },
  fromInput: {
    marginBottom: spacing.xs,
  },
  gpsRow: {
    marginBottom: spacing.md,
  },
  swap: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.sm,
  },
  list: {
    marginTop: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.ms,
    paddingBottom: spacing.xs,
  },
  listTitle: {
    ...typography.label,
    color: colors.textSecondary,
    textTransform: 'uppercase',
  },
  clear: {
    ...typography.label,
    color: colors.error,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.ms,
    gap: spacing.ms,
  },
  icons: {
    flexDirection: 'row',
    gap: spacing.xxs,
  },
  rowText: {
    flex: 1,
  },
  rowTitle: {
    ...typography.bodyMedium,
    color: colors.text,
    flex: 1,
  },
  rowMeta: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
