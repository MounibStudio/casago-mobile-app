import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { CustomButton } from '../../components/common';
import { useAuth } from '../../context/AuthContext';
import { useFavorites } from '../../context/FavoritesContext';
import { getItem, removeItem, setItem } from '../../services/storageService';
import { CACHE_DURATIONS, STORAGE_KEYS } from '../../utils/constants';
import { DEFAULT_PREFERENCES, normalizePreferences } from '../../utils/locationHelpers';
import { colors, radius, spacing, typography } from '../../theme';

const MOBILITY_MODES = [
  { id: 'Tramway', label: 'Tramway', icon: 'train-outline' },
  { id: 'Busway', label: 'Busway', icon: 'bus-outline' },
  { id: 'Bus', label: 'Bus', icon: 'bus' },
  { id: 'Multimodale', label: 'Multimodale', icon: 'git-branch-outline' },
];

const TRIP_CRITERIA = [
  { id: 'Pertinent', label: 'Plus pertinent', icon: 'sparkles-outline' },
  { id: 'Moins cher', label: 'Moins cher', icon: 'cash-outline' },
  { id: 'Plus rapide', label: 'Plus rapide', icon: 'flash-outline' },
];

/** Initiales de l'avatar : « Sara Alami » donne « SA ». */
function getInitials(fullName) {
  // /\s+/ = un ou plusieurs espaces
  const words = String(fullName || '').split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'CG';
  return words.slice(0, 2).map((word) => word[0].toUpperCase()).join('');
}

/** Indique si une météo est enregistrée et utilisable hors-ligne (moins de 6 h). */
function getWeatherCacheLabel(weatherCache) {
  // Les anciennes versions enregistraient la date sous un autre nom
  const savedAt = weatherCache?.cachedAt || weatherCache?.updatedAt || weatherCache?.timestamp;
  if (!savedAt) return 'Aucun cache enregistré';

  const age = Date.now() - new Date(savedAt).getTime();
  if (Number.isNaN(age) || age < 0) return 'Horodatage indisponible';
  if (age >= CACHE_DURATIONS.WEATHER) return 'Cache expiré';

  const time = new Date(savedAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  return `En cache · Actualisé à ${time}`;
}

// Petit composant pour choisir un mode ou un critère (TP2 : props réutilisables)
function ChoiceChip({ item, selected, onPress, disabled }) {
  return (
    <Pressable
      disabled={disabled}
      onPress={() => onPress(item.id)}
      style={[styles.choiceChip, selected && styles.choiceChipSelected]}
    >
      <Ionicons name={item.icon} size={18} color={selected ? colors.primary : colors.textSecondary} />
      <Text style={[styles.choiceText, selected && styles.choiceTextSelected]}>{item.label}</Text>
    </Pressable>
  );
}

/**
 * Écran Profil (TP4 : Contextes + useState/useEffect ; TP6 : AsyncStorage).
 */
export default function ProfileScreen({ navigation }) {
  const { user, logout } = useAuth();
  const { routes: favoriteRoutes, stops: favoriteStops } = useFavorites();

  const [preferredMode, setPreferredMode] = useState(DEFAULT_PREFERENCES.mode);
  const [preferredCriterion, setPreferredCriterion] = useState(DEFAULT_PREFERENCES.criterion);
  const [searchesCount, setSearchesCount] = useState(0);
  const [weatherCache, setWeatherCache] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmingLogout, setConfirmingLogout] = useState(false);

  // Recharge préférences, historique et cache météo à chaque affichage de l'onglet
  useEffect(() => {
    const loadProfileData = async () => {
      const preferences = normalizePreferences(await getItem(STORAGE_KEYS.PREFERENCES));
      const searches = await getItem(STORAGE_KEYS.RECENT_SEARCHES, []);
      const cache = await getItem(STORAGE_KEYS.WEATHER_CACHE);

      setPreferredMode(preferences.mode);
      setPreferredCriterion(preferences.criterion);
      setSearchesCount(Array.isArray(searches) ? searches.length : 0);
      setWeatherCache(cache);
    };

    loadProfileData();
    return navigation.addListener('focus', loadProfileData);
  }, [navigation]);

  // Efface le message de confirmation après 2,5 secondes (TP4 : nettoyage useEffect)
  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(''), 2500);
    return () => clearTimeout(timer);
  }, [feedback]);

  // Sauvegarde mode + critère ensemble dans @casago_preferences (TP6 : AsyncStorage)
  const savePreferences = async (nextMode, nextCriterion, message) => {
    if (saving) return;
    setSaving(true);

    const ok = await setItem(STORAGE_KEYS.PREFERENCES, {
      mode: nextMode,
      criterion: nextCriterion,
      updatedAt: new Date().toISOString(),
    });

    if (ok) {
      setPreferredMode(nextMode);
      setPreferredCriterion(nextCriterion);
      setFeedback(message);
    } else {
      setFeedback('Impossible d’enregistrer la préférence.');
    }
    setSaving(false);
  };

  const handleClearHistory = async () => {
    const ok = await removeItem(STORAGE_KEYS.RECENT_SEARCHES);
    if (ok) {
      setSearchesCount(0);
      setFeedback('Historique de recherche vidé.');
    }
  };

  const stopsCount = favoriteStops.length;
  const routesCount = favoriteRoutes.length;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {/* Carte identité */}
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{getInitials(user?.fullName)}</Text>
        </View>
        <View style={styles.identity}>
          <Text style={styles.profileName}>{user?.fullName || 'Voyageur CasaGo'}</Text>
          {user?.email ? <Text style={styles.profileEmail}>{user.email}</Text> : null}
        </View>
      </View>

      {/* Chiffres clés */}
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{stopsCount + routesCount}</Text>
          <Text style={styles.statLabel}>Favoris</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{stopsCount}</Text>
          <Text style={styles.statLabel}>Lignes / Arrêts</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{searchesCount}</Text>
          <Text style={styles.statLabel}>Recherches</Text>
        </View>
      </View>

      {feedback ? <Text style={styles.feedback}>{feedback}</Text> : null}

      {/* Préférences de mobilité */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Transport préféré</Text>
        <View style={styles.grid}>
          {MOBILITY_MODES.map((item) => (
            <ChoiceChip
              key={item.id}
              item={item}
              selected={preferredMode === item.id}
              disabled={saving}
              onPress={(mode) => savePreferences(mode, preferredCriterion, `Mode favori : ${mode}`)}
            />
          ))}
        </View>
      </View>

      {/* Critère de tri préféré (#50) */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Critère de trajet préféré</Text>
        <View style={styles.grid}>
          {TRIP_CRITERIA.map((item) => (
            <ChoiceChip
              key={item.id}
              item={item}
              selected={preferredCriterion === item.id}
              disabled={saving}
              onPress={(criterion) => savePreferences(preferredMode, criterion, `Critère favori : ${criterion}`)}
            />
          ))}
        </View>
      </View>

      {/* Lien vers Agences, tarifs & abonnements */}
      <Pressable
        style={styles.linkCard}
        onPress={() => navigation.navigate('LignesTab', { screen: 'AgenciesSubscriptions' })}
      >
        <Ionicons name="business-outline" size={20} color={colors.primary} />
        <Text style={styles.linkText}>Agences, tarifs & abonnements</Text>
        <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
      </Pressable>

      {/* Stockage hors-ligne */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Stockage local (hors-ligne)</Text>
        <Text style={styles.infoLine}>Météo : {getWeatherCacheLabel(weatherCache)}</Text>
        <Text style={styles.infoLine}>
          Favoris : {stopsCount} ligne(s)/arrêt(s) · {routesCount} trajet(s)
        </Text>
        <CustomButton
          title={searchesCount > 0 ? `Vider l'historique (${searchesCount})` : 'Historique vide'}
          variant="outline"
          disabled={searchesCount === 0}
          onPress={handleClearHistory}
          style={styles.historyButton}
        />
      </View>

      {/* Déconnexion avec confirmation simple */}
      {confirmingLogout ? (
        <View style={styles.confirmBox}>
          <Text style={styles.confirmText}>Voulez-vous vous déconnecter ?</Text>
          <View style={styles.confirmRow}>
            <CustomButton
              title="Annuler"
              variant="outline"
              fullWidth={false}
              onPress={() => setConfirmingLogout(false)}
              style={styles.confirmButton}
            />
            <CustomButton
              title="Se déconnecter"
              variant="danger"
              fullWidth={false}
              onPress={logout}
              style={styles.confirmButton}
            />
          </View>
        </View>
      ) : (
        <CustomButton title="Se déconnecter" variant="danger" onPress={() => setConfirmingLogout(true)} />
      )}
    </ScrollView>
  );
}

// Tous les styles regroupés en bas du fichier
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, paddingBottom: spacing.xxl, gap: spacing.md },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.deep,
    padding: spacing.lg,
    borderRadius: radius.lg,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { ...typography.h3, color: colors.onPrimary },
  identity: { flex: 1 },
  profileName: { ...typography.h3, color: colors.onDark },
  profileEmail: { ...typography.caption, color: colors.onDeepMuted, marginTop: 2 },
  statsRow: { flexDirection: 'row', gap: spacing.sm },
  statBox: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    alignItems: 'center',
  },
  statValue: { ...typography.h2, color: colors.primary },
  statLabel: { ...typography.caption, color: colors.textSecondary, textAlign: 'center' },
  feedback: {
    ...typography.caption,
    color: colors.success,
    backgroundColor: colors.successLight,
    padding: spacing.sm,
    borderRadius: radius.md,
    textAlign: 'center',
    fontWeight: '600',
  },
  section: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  sectionTitle: { ...typography.h3, color: colors.text },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  choiceChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
  },
  choiceChipSelected: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  choiceText: { ...typography.caption, color: colors.text, fontWeight: '600' },
  choiceTextSelected: { color: colors.primary },
  linkCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  linkText: { ...typography.bodyMedium, color: colors.text, flex: 1 },
  infoLine: { ...typography.body, color: colors.textSecondary },
  historyButton: { marginTop: spacing.xs },
  confirmBox: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  confirmText: { ...typography.bodyMedium, color: colors.text, textAlign: 'center' },
  confirmRow: { flexDirection: 'row', justifyContent: 'center', gap: spacing.sm },
  confirmButton: { flex: 1 },
});
