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
import { colors, radius, spacing, typography } from '../../theme';

const EMPTY_FIELD = { text: '', place: null };
const MIN_LENGTH = 3;

const normalize = (text) =>
  String(text || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

// Liste des arrêts locaux sans doublon pour l'autocomplétion hors-ligne
const STOPS = [
  ...casablancaLines.reduce((map, line) => {
    for (const stop of line.stops) {
      const types = map.get(stop) ?? [];
      if (!types.includes(line.type)) types.push(line.type);
      map.set(stop, types);
    }
    return map;
  }, new Map()),
].map(([label, types]) => ({ label, types }));

function getSuggestions(text, recents) {
  const query = normalize(text);
  if (!query) return [];

  const recentPlaces = recents.flatMap((item) => (item?.from?.label && item?.to?.label ? [item.from, item.to] : []));
  const seen = new Set();

  return [...recentPlaces, ...STOPS]
    .filter(({ label }) => {
      const key = normalize(label);
      if (!key.includes(query) || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 5);
}

function validate(fromText, toText) {
  const check = (text, emptyMsg) => {
    const trimmed = text.trim();
    if (!trimmed) return emptyMsg;
    return trimmed.length < MIN_LENGTH ? `Au moins ${MIN_LENGTH} caractères.` : undefined;
  };
  const errors = {
    from: check(fromText, 'Saisissez un lieu de départ.'),
    to: check(toText, "Saisissez un lieu d'arrivée."),
  };
  if (!errors.from && !errors.to && normalize(fromText) === normalize(toText)) {
    errors.to = "L'arrivée doit être différente du départ.";
  }
  return errors;
}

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
  const [activeField, setActiveField] = useState(null);
  const [recents, setRecents] = useState([]);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // Charge l'historique depuis AsyncStorage quand l'écran devient actif
  useEffect(() => {
    const loadRecents = async () => {
      const saved = await getItem(STORAGE_KEYS.RECENT_SEARCHES, []);
      setRecents(Array.isArray(saved) ? saved.filter((item) => item?.from?.label && item?.to?.label) : []);
    };
    loadRecents();
    return navigation?.addListener?.('focus', loadRecents);
  }, [navigation]);

  const changeText = (field, text) => {
    if (field === 'from') setFrom({ text, place: null });
    else setTo({ text, place: null });
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const pickSuggestion = (field, suggestion) => {
    const place = 'latitude' in suggestion ? suggestion : null;
    if (field === 'from') setFrom({ text: suggestion.label, place });
    else setTo({ text: suggestion.label, place });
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
    setErrors((prev) => ({ ...prev, from: undefined }));
    setError(null);
    setActiveField(null);
  };

  // Calcule l'itinéraire et ouvre RouteDetails avec toutes les options multimodales
  const search = async (start = from, end = to) => {
    if (loading) return;

    const formErrors = validate(start.text, end.text);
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
      const key = (item) => `${normalize(item.from.label)}>${normalize(item.to.label)}`;
      const next = [entry, ...recents.filter((item) => key(item) !== key(entry))].slice(0, MAX_RECENT_SEARCHES);
      setRecents(next);
      await setItem(STORAGE_KEYS.RECENT_SEARCHES, next);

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

  const activeText = activeField === 'from' ? from.text : activeField === 'to' ? to.text : '';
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
              <Pressable key={item.label} style={styles.row} onPress={() => pickSuggestion(activeField, item)}>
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
