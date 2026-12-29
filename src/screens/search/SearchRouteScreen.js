import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { CustomButton, CustomInput, ErrorBanner } from '../../components/common';
import GpsLocationButton from '../../components/transport/GpsLocationButton';
import { casablancaLines, LINE_TYPE_LABELS } from '../../data/casablancaLines';
import { searchAddress } from '../../services/geocodingService';
import { getRoute, getTripOptions } from '../../services/routingService';
import { getItem, removeItem, setItem } from '../../services/storageService';
import { MAX_RECENT_SEARCHES, STORAGE_KEYS } from '../../utils/constants';
import { normalizeText } from '../../utils/formatters';
import { colors, radius, spacing, typography } from '../../theme';

// Un champ garde le texte tapé et, si le lieu est déjà connu, ses coordonnées GPS
const EMPTY_FIELD = { text: '', place: null };
const MIN_LENGTH = 3;
const MAX_SUGGESTIONS = 5;

// Liste de tous les arrêts, sans doublon : { label: 'Anoual', types: ['tramway', 'bus'] }
const STOPS = [];
for (const line of casablancaLines) {
  for (const label of line.stops) {
    const knownStop = STOPS.find((stop) => stop.label === label);
    if (!knownStop) {
      STOPS.push({ label, types: [line.type] });
    } else if (!knownStop.types.includes(line.type)) {
      knownStop.types.push(line.type);
    }
  }
}

/** Propose 5 lieux au maximum : d'abord les recherches récentes, puis les arrêts (sans Internet). */
function getSuggestions(text, recents) {
  const query = normalizeText(text);
  if (!query) return [];

  const places = [];
  for (const item of recents) places.push(item.from, item.to);

  const suggestions = [];
  for (const place of [...places, ...STOPS]) {
    const name = normalizeText(place.label);
    const alreadyListed = suggestions.some((item) => normalizeText(item.label) === name);
    if (name.includes(query) && !alreadyListed && suggestions.length < MAX_SUGGESTIONS) {
      suggestions.push(place);
    }
  }
  return suggestions;
}

function validateField(text, emptyMessage) {
  if (!text.trim()) return emptyMessage;
  return text.trim().length < MIN_LENGTH ? `Au moins ${MIN_LENGTH} caractères.` : undefined;
}

/** Vérifie le départ et l'arrivée avant d'appeler les API. */
function validateSearch(fromText, toText) {
  const errors = {
    from: validateField(fromText, 'Saisissez un lieu de départ.'),
    to: validateField(toText, "Saisissez un lieu d'arrivée."),
  };
  if (!errors.from && !errors.to && normalizeText(fromText) === normalizeText(toText)) {
    errors.to = "L'arrivée doit être différente du départ.";
  }
  return errors;
}

/** Deux recherches sont identiques si elles ont le même départ et la même arrivée. */
function isSameSearch(a, b) {
  return (
    normalizeText(a.from.label) === normalizeText(b.from.label) &&
    normalizeText(a.to.label) === normalizeText(b.to.label)
  );
}

/** Donne les coordonnées du lieu : déjà connues, ou demandées à l'API de géocodage. */
async function resolvePlace({ text, place }) {
  if (place) return place;
  const label = text.trim();
  const [first] = await searchAddress(label);
  if (!first) throw new Error(`Adresse introuvable : « ${label} ».`);
  return { label, latitude: first.latitude, longitude: first.longitude };
}

/**
 * Écran Recherche d'itinéraire (TP4 : useState/useEffect ; TP5 : geocoding + routing ; TP6 : historique).
 */
export default function SearchRouteScreen({ navigation }) {
  const [from, setFrom] = useState(EMPTY_FIELD);
  const [to, setTo] = useState(EMPTY_FIELD);
  const [activeField, setActiveField] = useState(null); // 'from', 'to' ou null
  const [recents, setRecents] = useState([]);
  const [errors, setErrors] = useState({}); // erreurs de saisie, sous chaque champ
  const [error, setError] = useState(null); // erreur d'API, dans le bandeau rouge
  const [loading, setLoading] = useState(false);

  // Relit l'historique au premier affichage, puis à chaque retour sur l'écran ('focus')
  useEffect(() => {
    const loadRecents = async () => {
      const saved = await getItem(STORAGE_KEYS.RECENT_SEARCHES, []);
      setRecents(Array.isArray(saved) ? saved.filter((item) => item?.from?.label && item?.to?.label) : []);
    };
    loadRecents();
    return navigation.addListener('focus', loadRecents);
  }, [navigation]);

  const setField = (field, value) => (field === 'from' ? setFrom(value) : setTo(value));

  // Nouveau texte tapé : les anciennes coordonnées ne sont plus valables
  const changeText = (field, text) => {
    setField(field, { text, place: null });
    setErrors((previous) => ({ ...previous, [field]: undefined }));
  };

  // Une recherche récente a déjà ses coordonnées, un simple nom d'arrêt n'en a pas
  const pickSuggestion = (suggestion) => {
    const place = 'latitude' in suggestion ? suggestion : null;
    setField(activeField, { text: suggestion.label, place });
    setActiveField(null);
  };

  const swap = () => {
    setFrom(to);
    setTo(from);
    setErrors({});
    setError(null);
  };

  const selectGpsOrigin = (place) => {
    setFrom({ text: place.label, place });
    setErrors((previous) => ({ ...previous, from: undefined }));
    setError(null);
    setActiveField(null);
  };

  /**
   * Recherche complète (TP5 : try / catch / finally) :
   * vérifier la saisie, trouver les coordonnées, calculer les trajets,
   * enregistrer la recherche, puis ouvrir l'écran Détails (TP3 : navigate avec paramètres).
   */
  const search = async (start = from, end = to) => {
    if (loading) return;

    const formErrors = validateSearch(start.text, end.text);
    setErrors(formErrors);
    if (formErrors.from || formErrors.to) return;

    setActiveField(null);
    setError(null);
    setLoading(true);

    try {
      const origin = await resolvePlace(start);
      const destination = await resolvePlace(end);
      const route = await getRoute(origin, destination);
      const options = await getTripOptions(origin, destination);

      const entry = { from: origin, to: destination };
      const others = recents.filter((item) => !isSameSearch(item, entry));
      const newRecents = [entry, ...others].slice(0, MAX_RECENT_SEARCHES);
      setRecents(newRecents);
      await setItem(STORAGE_KEYS.RECENT_SEARCHES, newRecents);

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
  };

  const clearRecents = async () => {
    setRecents([]);
    await removeItem(STORAGE_KEYS.RECENT_SEARCHES);
  };

  const activeText = activeField === 'from' ? from.text : to.text;
  const suggestions = activeField ? getSuggestions(activeText, recents) : [];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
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
            containerStyle={styles.fromInput}
          />

          <View style={styles.gpsRow}>
            <GpsLocationButton disabled={loading} onSelectLocation={selectGpsOrigin} />
          </View>

          <CustomInput
            label="Arrivée"
            icon="location"
            placeholder="Ex. Casa-Port, Morocco Mall"
            value={to.text}
            onChangeText={(text) => changeText('to', text)}
            error={errors.to}
            onFocus={() => setActiveField('to')}
            onSubmitEditing={() => search()}
          />
        </View>

        <Pressable style={styles.swap} onPress={swap}>
          <Ionicons name="swap-vertical" size={22} color={colors.primary} />
        </Pressable>
      </View>

      <ErrorBanner message={error} onRetry={() => search()} />

      <CustomButton title="Rechercher l'itinéraire" loading={loading} onPress={() => search()} />

      {suggestions.length > 0 ? (
        <View style={styles.list}>
          {suggestions.map((item) => {
            const isRecent = 'latitude' in item;
            const meta = isRecent
              ? 'Recherche récente'
              : item.types.map((type) => LINE_TYPE_LABELS[type]).join(' · ');

            return (
              <Pressable key={item.label} style={styles.row} onPress={() => pickSuggestion(item)}>
                <Ionicons name={isRecent ? 'time-outline' : 'bus-outline'} size={20} color={colors.primary} />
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
            <Pressable onPress={clearRecents}>
              <Text style={styles.clear}>Effacer</Text>
            </Pressable>
          </View>

          {recents.map((item) => (
            <Pressable
              key={`${item.from.label}>${item.to.label}`}
              style={styles.row}
              onPress={() => {
                const start = { text: item.from.label, place: item.from };
                const end = { text: item.to.label, place: item.to };
                setFrom(start);
                setTo(end);
                search(start, end);
              }}
            >
              <Ionicons name="time-outline" size={20} color={colors.textSecondary} />
              <Text style={styles.rowTitle}>{item.from.label} → {item.to.label}</Text>
            </Pressable>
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
  intro: { ...typography.h2, color: colors.text },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  fields: { flex: 1 },
  fromInput: { marginBottom: spacing.xs },
  gpsRow: { marginBottom: spacing.md },
  swap: {
    width: 42,
    height: 42,
    borderRadius: radius.full,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.sm,
  },
  list: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
  },
  listTitle: { ...typography.label, color: colors.textSecondary, textTransform: 'uppercase' },
  clear: { ...typography.label, color: colors.error },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  rowText: { flex: 1 },
  rowTitle: { ...typography.bodyMedium, color: colors.text },
  rowMeta: { ...typography.caption, color: colors.textSecondary },
});
