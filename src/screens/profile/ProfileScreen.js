
import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../../context/AuthContext';
import { useFavorites } from '../../context/FavoritesContext';
import FadeInView from '../../components/common/FadeInView';

import {
  getItem,
  removeItem,
  setItem,
} from '../../services/storageService';

import {
  STORAGE_KEYS,
  CACHE_DURATIONS,
} from '../../utils/constants';

import {
  DEFAULT_PREFERENCES,
  normalizePreferences,
} from '../../utils/locationHelpers';

import {
  colors,
  radius,
  spacing,
  typography,
} from '../../theme';

// Modes de transport disponibles
const MOBILITY_MODES = [
  {
    id: 'Tramway',
    label: 'Tramway',
    icon: 'train-outline',
    tint: colors.transport.tramway,
    background: '#FCE7EF',
  },
  {
    id: 'Busway',
    label: 'Busway',
    icon: 'bus-outline',
    tint: colors.warningDark,
    background: colors.warningLight,
  },
  {
    id: 'Bus',
    label: 'Bus',
    icon: 'bus',
    tint: colors.success,
    background: colors.successLight,
  },
  {
    id: 'Multimodale',
    label: 'Multimodale',
    icon: 'git-branch-outline',
    tint: colors.primary,
    background: colors.primaryLight,
  },
];

// Criteres de classement preferes pour les trajets (#50)
const TRIP_CRITERIA = [
  {
    id: 'Pertinent',
    label: 'Plus pertinent',
    icon: 'sparkles-outline',
    tint: colors.primary,
    background: colors.primaryLight,
  },
  {
    id: 'Moins cher',
    label: 'Moins cher',
    icon: 'cash-outline',
    tint: colors.success,
    background: colors.successLight,
  },
  {
    id: 'Plus rapide',
    label: 'Plus rapide',
    icon: 'flash-outline',
    tint: colors.warningDark,
    background: colors.warningLight,
  },
];

// Recuperer les initiales de l'utilisateur
function getInitials(fullName) {
  const name = String(fullName || '').trim();

  if (!name) return 'CG';

  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

// Afficher l'etat du cache meteo
function formatWeatherStatus(weatherCache) {
  const timestamp =
    weatherCache?.cachedAt ||
    weatherCache?.updatedAt ||
    weatherCache?.timestamp;

  if (!weatherCache || !timestamp) {
    return {
      text: 'Aucun cache enregistré',
      color: colors.textSecondary,
    };
  }

  const date = new Date(timestamp);
  const age = Date.now() - date.getTime();

  if (
    Number.isNaN(date.getTime()) ||
    age < 0
  ) {
    return {
      text: 'Horodatage indisponible',
      color: colors.textSecondary,
    };
  }

  if (age >= CACHE_DURATIONS.WEATHER) {
    return {
      text: 'Cache expiré — actualisation nécessaire',
      color: colors.warningDark,
    };
  }

  const time = date.toLocaleTimeString(
    'fr-FR',
    {
      hour: '2-digit',
      minute: '2-digit',
    }
  );

  return {
    text: `En cache · Actualisé à ${time}`,
    color: colors.success,
  };
}

// Composant des statistiques
function StatItem({ icon, value, label }) {
  return (
    <View
      style={styles.statItem}
      accessible
      accessibilityLabel={`${label} : ${value}`}
    >
      <Text style={styles.statValue}>
        {value}
      </Text>

      <Text style={styles.statLabel}>
        {label}
      </Text>
    </View>
  );
}

// Composant de preference de mobilite
function MobilityOption({
  item,
  selected,
  onSelect,
  disabled,
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={item.label}
      accessibilityState={{
        selected,
        disabled,
      }}
      disabled={disabled}
      onPress={() => onSelect(item.id)}
      style={({ pressed }) => [
        styles.mobilityOption,

        selected &&
          styles.mobilityOptionSelected,

        pressed &&
          styles.pressed,

        disabled &&
          styles.optionDisabled,
      ]}
    >
      <View style={styles.mobilityTop}>
        <View
          style={[
            styles.mobilityIcon,
            {
              backgroundColor:
                item.background,
            },
          ]}
        >
          <Ionicons
            name={item.icon}
            size={22}
            color={item.tint}
          />
        </View>

        {selected ? (
          <Ionicons
            name="checkmark-circle"
            size={20}
            color={colors.primary}
          />
        ) : (
          <View style={styles.radioCircle} />
        )}
      </View>

      <Text
        style={[
          styles.mobilityLabel,
          selected &&
            styles.mobilityLabelSelected,
        ]}
      >
        {item.label}
      </Text>
    </Pressable>
  );
}

// Composant reutilisable des lignes de stockage
function StorageRow({
  icon,
  iconColor = colors.primary,
  iconBackground = colors.primaryLight,
  title,
  subtitle,
  subtitleColor = colors.textSecondary,
  onPress,
  disabled = false,
}) {
  const content = (
    <>
      <View
        style={[
          styles.storageIcon,
          {
            backgroundColor:
              iconBackground,
          },
        ]}
      >
        <Ionicons
          name={icon}
          size={21}
          color={iconColor}
        />
      </View>

      <View style={styles.storageText}>
        <Text style={styles.storageTitle}>
          {title}
        </Text>

        <Text
          style={[
            styles.storageSubtitle,
            { color: subtitleColor },
          ]}
        >
          {subtitle}
        </Text>
      </View>

      {onPress && !disabled ? (
        <Ionicons
          name="chevron-forward"
          size={18}
          color={colors.textSecondary}
        />
      ) : null}
    </>
  );

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={title}
        accessibilityHint={subtitle}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={onPress}
        style={({ pressed }) => [
          styles.storageRow,

          pressed && styles.pressed,

          disabled &&
            styles.storageDisabled,
        ]}
      >
        {content}
      </Pressable>
    );
  }

  return (
    <View style={styles.storageRow}>
      {content}
    </View>
  );
}

export default function ProfileScreen({ navigation }) {
  const { user, logout } = useAuth();
  const { routes: favoriteRoutes, stops: favoriteStops } = useFavorites();

  const [preferredMode, setPreferredMode] =
    useState(DEFAULT_PREFERENCES.mode);

  const [preferredCriterion, setPreferredCriterion] =
    useState(DEFAULT_PREFERENCES.criterion);

  const [stats, setStats] = useState({
    searchesCount: 0,
    weatherCache: null,
  });

  const [feedback, setFeedback] =
    useState(null);

  const [savingPreference, setSavingPreference] =
    useState(false);

  const feedbackTimer = useRef(null);

  // Nettoyer le timer lorsque l'ecran est demonte
  useEffect(() => {
    return () => {
      clearTimeout(feedbackTimer.current);
    };
  }, []);

  // Charger les donnees a chaque ouverture du profil
  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const loadProfileData = async () => {
        const [
          preferences,
          searches,
          weatherCache,
        ] = await Promise.all([
          getItem(
            STORAGE_KEYS.PREFERENCES,
            DEFAULT_PREFERENCES
          ),

          getItem(
            STORAGE_KEYS.RECENT_SEARCHES,
            []
          ),

          getItem(
            STORAGE_KEYS.WEATHER_CACHE,
            null
          ),
        ]);

        if (!isActive) return;

        const cleanPrefs =
          normalizePreferences(preferences);

        setPreferredMode(cleanPrefs.mode);
        setPreferredCriterion(
          cleanPrefs.criterion
        );

        setStats({
          searchesCount:
            Array.isArray(searches)
              ? searches.length
              : 0,

          weatherCache,
        });
      };

      loadProfileData();

      return () => {
        isActive = false;
      };
    }, [])
  );

  // Afficher un message temporaire
  const showFeedback = (
    message,
    type = 'success'
  ) => {
    clearTimeout(feedbackTimer.current);

    setFeedback({ message, type });

    feedbackTimer.current = setTimeout(
      () => setFeedback(null),
      2500
    );
  };

  // Enregistrer mode et critere ensemble dans @casago_preferences
  const savePreferences = async (
    nextMode,
    nextCriterion,
    feedbackText
  ) => {
    setSavingPreference(true);

    try {
      const saved = await setItem(
        STORAGE_KEYS.PREFERENCES,
        {
          mode: nextMode,
          criterion: nextCriterion,
          updatedAt:
            new Date().toISOString(),
        }
      );

      if (!saved) {
        showFeedback(
          'Impossible d’enregistrer la préférence.',
          'error'
        );

        return;
      }

      setPreferredMode(nextMode);
      setPreferredCriterion(
        nextCriterion
      );

      showFeedback(feedbackText);
    } catch {
      showFeedback(
        'Impossible d’enregistrer la préférence.',
        'error'
      );
    } finally {
      setSavingPreference(false);
    }
  };

  // Enregistrer le transport prefere
  const handleSelectMode = async (mode) => {
    if (
      savingPreference ||
      mode === preferredMode
    ) {
      return;
    }

    await savePreferences(
      mode,
      preferredCriterion,
      `Mode favori : ${mode}`
    );
  };

  // Enregistrer le critere de trajet prefere
  const handleSelectCriterion = async (
    criterion
  ) => {
    if (
      savingPreference ||
      criterion === preferredCriterion
    ) {
      return;
    }

    await savePreferences(
      preferredMode,
      criterion,
      `Critère favori : ${criterion}`
    );
  };

  // Vider uniquement l'historique des recherches
  const handleClearHistory = async () => {
    const removed = await removeItem(
      STORAGE_KEYS.RECENT_SEARCHES
    );

    if (!removed) {
      showFeedback(
        'Impossible de vider l’historique.',
        'error'
      );

      return;
    }

    setStats((previous) => ({
      ...previous,
      searchesCount: 0,
    }));

    showFeedback(
      'Historique de recherche vidé'
    );
  };

  // Confirmation avant deconnexion
  const confirmLogout = () => {
    const message =
      'Voulez-vous vraiment vous déconnecter ? Vos trajets et lignes favoris seront conservés.';

    if (Platform.OS === 'web') {
      if (window.confirm(message)) {
        logout();
      }

      return;
    }

    Alert.alert(
      'Déconnexion',
      message,
      [
        {
          text: 'Annuler',
          style: 'cancel',
        },
        {
          text: 'Se déconnecter',
          style: 'destructive',
          onPress: logout,
        },
      ]
    );
  };

  const stopsCount = favoriteStops.length;
  const routesCount = favoriteRoutes.length;
  const totalFavorites = stopsCount + routesCount;

  const weatherStatus =
    formatWeatherStatus(
      stats.weatherCache
    );

  const hasFeedbackError =
    feedback?.type === 'error';

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={
        styles.scrollContent
      }
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.inner}>

        {/* 1. CARTE CASAGO */}
        <FadeInView delay={40} offset={24}>
        <View style={styles.profileCard}>
          <Text
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={styles.cardWatermark}
          >
            CASA
          </Text>

          <View style={styles.cardTop}>
            <Text style={styles.cardBrand}>CasaGo</Text>

            <View style={styles.sessionBadge}>
              <View style={styles.statusDot} />

              <Text style={styles.sessionText}>
                Session active
              </Text>
            </View>
          </View>

          <View style={styles.profileHeader}>

            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {getInitials(user?.fullName)}
              </Text>
            </View>

            <View style={styles.profileIdentity}>
              <Text style={styles.profileName}>
                {
                  user?.fullName ||
                  'Voyageur CasaGo'
                }
              </Text>

              {user?.email ? (
                <Text
                  numberOfLines={1}
                  style={styles.profileEmail}
                >
                  {user.email}
                </Text>
              ) : null}
            </View>

          </View>
        </View>
        </FadeInView>

        {/* 2. CHIFFRES CLES */}
        <FadeInView delay={120}>
          <View style={styles.statsRow}>
            <StatItem
              icon="star-outline"
              value={totalFavorites}
              label="Favoris"
            />

            <StatItem
              icon="bus-outline"
              value={stopsCount}
              label="Lignes / Arrêts"
            />

            <StatItem
              icon="search-outline"
              value={stats.searchesCount}
              label="Recherches"
            />
          </View>
        </FadeInView>

        {/* MESSAGE DE CONFIRMATION */}
        {feedback ? (
          <View
            style={[
              styles.feedback,

              hasFeedbackError &&
                styles.feedbackError,
            ]}
          >
            <Ionicons
              name={
                hasFeedbackError
                  ? 'alert-circle-outline'
                  : 'checkmark-circle'
              }
              size={21}
              color={
                hasFeedbackError
                  ? colors.error
                  : colors.success
              }
            />

            <Text
              accessibilityLiveRegion="polite"
              style={[
                styles.feedbackText,

                hasFeedbackError &&
                  styles.feedbackErrorText,
              ]}
            >
              {feedback.message}
            </Text>
          </View>
        ) : null}

        {/* 3. PREFERENCES DE MOBILITE */}
        <FadeInView delay={200}>
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text
              accessibilityRole="header"
              style={styles.sectionTitle}
            >
              Préférences de mobilité
            </Text>

            <Text style={styles.sectionDescription}>
              Choisissez votre transport préféré
              pour vos déplacements à Casablanca.
            </Text>
          </View>

          <View style={styles.mobilityGrid}>
            {MOBILITY_MODES.map((item) => (
              <MobilityOption
                key={item.id}
                item={item}
                selected={
                  preferredMode === item.id
                }
                onSelect={handleSelectMode}
                disabled={savingPreference}
              />
            ))}
          </View>
        </View>
        </FadeInView>

        {/* 3.2. CRITERE DE TRAJET PREFERE */}
        <FadeInView delay={220}>
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text
              accessibilityRole="header"
              style={styles.sectionTitle}
            >
              Critère de trajet préféré
            </Text>

            <Text style={styles.sectionDescription}>
              Tri proposé par défaut lors de vos
              recherches d’itinéraires.
            </Text>
          </View>

          <View style={styles.mobilityGrid}>
            {TRIP_CRITERIA.map((item) => (
              <MobilityOption
                key={item.id}
                item={item}
                selected={
                  preferredCriterion === item.id
                }
                onSelect={
                  handleSelectCriterion
                }
                disabled={savingPreference}
              />
            ))}
          </View>
        </View>
        </FadeInView>

        {/* 3.5. INFOS PRATIQUES */}
        <FadeInView delay={240}>
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text
              accessibilityRole="header"
              style={styles.sectionTitle}
            >
              Infos pratiques
            </Text>

            <Text style={styles.sectionDescription}>
              Préparez vos déplacements sur le réseau de Casablanca.
            </Text>
          </View>

          <View style={styles.storageCard}>
            <StorageRow
              icon="business-outline"
              iconColor={colors.primary}
              iconBackground={colors.primaryLight}
              title="Agences, tarifs & abonnements"
              subtitle="Agences commerciales, grille tarifaire et cartes d'abonnement"
              onPress={() =>
                navigation.navigate('LignesTab', {
                  screen: 'AgenciesSubscriptions',
                })
              }
            />
          </View>
        </View>
        </FadeInView>

        {/* 4. STOCKAGE HORS-LIGNE */}
        <FadeInView delay={280}>
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text
              accessibilityRole="header"
              style={styles.sectionTitle}
            >
              Stockage hors-ligne
            </Text>

            <Text style={styles.sectionDescription}>
              Retrouvez vos données enregistrées
              sur cet appareil.
            </Text>
          </View>

          <View style={styles.storageCard}>
            <StorageRow
              icon="cloud-outline"
              title="Cache météo Casablanca"
              subtitle={weatherStatus.text}
              subtitleColor={
                weatherStatus.color
              }
            />

            <View style={styles.rowDivider} />

            <StorageRow
              icon="star"
              iconColor={colors.warningDark}
              iconBackground={colors.warningLight}
              title="Favoris enregistrés"
              subtitle={
                `${stopsCount} ligne${
                  stopsCount > 1
                    ? 's'
                    : ''
                } & arrêt${
                  stopsCount > 1
                    ? 's'
                    : ''
                } · ${routesCount} trajet${
                  routesCount > 1
                    ? 's'
                    : ''
                }`
              }
            />

            <View style={styles.rowDivider} />

            <StorageRow
              icon="trash-outline"
              iconColor={colors.textSecondary}
              iconBackground={colors.surfaceMuted}
              title="Vider l’historique de recherche"
              subtitle={
                stats.searchesCount > 0
                  ? `${stats.searchesCount} recherche(s) enregistrée(s)`
                  : 'Historique déjà vide'
              }
              disabled={
                stats.searchesCount === 0
              }
              onPress={handleClearHistory}
            />
          </View>
        </View>
        </FadeInView>

        {/* 5. DECONNEXION */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Se déconnecter"
          onPress={confirmLogout}
          style={({ pressed }) => [
            styles.logoutButton,

            pressed &&
              styles.logoutPressed,
          ]}
        >
          <Ionicons
            name="log-out-outline"
            size={22}
            color={colors.error}
          />

          <Text style={styles.logoutText}>
            Se déconnecter
          </Text>
        </Pressable>

        {/* Signature CasaGo */}
        <View style={styles.footer}>
          <Text style={styles.footerBrand}>
            CasaGo.
          </Text>

          <Text style={styles.footerText}>
            Votre ville, à votre rythme.
          </Text>
        </View>

      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  scrollContent: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },

  inner: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    gap: spacing.lg,
  },

  // CARTE UTILISATEUR

  profileCard: {
    backgroundColor: colors.deep,
    borderRadius: 26,
    padding: spacing.ml,
    minHeight: 190,
    justifyContent: 'space-between',
    gap: spacing.lg,
    overflow: 'hidden',
  },

  cardWatermark: {
    position: 'absolute',
    right: -8,
    bottom: -30,
    fontSize: 96,
    fontWeight: '800',
    letterSpacing: -5,
    color: colors.deepRaised,
  },

  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },

  cardBrand: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.onPrimary,
  },

  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },

  avatar: {
    width: 56,
    height: 56,
    borderRadius: radius.full,
    backgroundColor: colors.saffron,
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    ...typography.h2,
    fontWeight: '800',
    color: colors.deep,
  },

  profileIdentity: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xs,
  },

  profileName: {
    ...typography.h2,
    fontWeight: '800',
    color: colors.onPrimary,
  },

  profileEmail: {
    ...typography.caption,
    color: colors.onDeepMuted,
  },

  sessionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    maxWidth: '100%',
    gap: spacing.xs,
    backgroundColor: colors.deepRaised,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: radius.full,
    backgroundColor: colors.onDeepSuccess,
  },

  sessionText: {
    ...typography.caption,
    color: colors.onDeepSuccess,
    fontWeight: '600',
    flexShrink: 1,
  },

  // STATISTIQUES

  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm + 2,
  },

  statItem: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: spacing.ms + 2,
    gap: 2,
  },

  statValue: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '800',
    letterSpacing: -1,
    color: colors.text,
    fontVariant: ['tabular-nums'],
  },

  statLabel: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.textSecondary,
  },

  // TITRES DES SECTIONS

  section: {
    gap: spacing.ms,
  },

  sectionHeader: {
    gap: spacing.xs,
  },

  sectionTitle: {
    ...typography.h3,
    fontWeight: '800',
    color: colors.text,
  },

  sectionDescription: {
    ...typography.caption,
    color: colors.textSecondary,
  },

  // PREFERENCES DE MOBILITE

  mobilityGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.ms,
  },

  mobilityOption: {
    flexBasis: '46%',
    flexGrow: 1,
    minWidth: 125,

    backgroundColor: colors.surface,

    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.surface,

    padding: spacing.ms,
    minHeight: 100,
    gap: spacing.sm,
  },

  mobilityOptionSelected: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },

  mobilityTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },

  mobilityIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },

  radioCircle: {
    width: 17,
    height: 17,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
  },

  mobilityLabel: {
    ...typography.bodyMedium,
    color: colors.text,
  },

  mobilityLabelSelected: {
    color: colors.primary,
    fontWeight: '700',
  },

  optionDisabled: {
    opacity: 0.7,
  },

  // STOCKAGE HORS-LIGNE

  storageCard: {
    backgroundColor: colors.surface,
    borderRadius: 22,
    paddingHorizontal: spacing.md,
  },

  storageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,

    minHeight: 70,
    paddingVertical: spacing.ms,
  },

  storageIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },

  storageText: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },

  storageTitle: {
    ...typography.bodyMedium,
    color: colors.text,
  },

  storageSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },

  storageDisabled: {
    opacity: 0.65,
  },

  rowDivider: {
    height: 1,
    backgroundColor: colors.divider,
  },

  // MESSAGES DE CONFIRMATION

  feedback: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,

    padding: spacing.ms,
    backgroundColor: colors.successLight,

    borderRadius: radius.md,
  },

  feedbackText: {
    ...typography.caption,
    color: colors.success,
    fontWeight: '600',
    flex: 1,
  },

  feedbackError: {
    backgroundColor: colors.errorLight,
  },

  feedbackErrorText: {
    color: colors.error,
  },

  // DECONNEXION

  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,

    minHeight: 56,
    padding: spacing.ms,

    backgroundColor: colors.surface,
    borderRadius: 22,
  },

  logoutPressed: {
    backgroundColor: colors.errorLight,
  },

  logoutText: {
    ...typography.button,
    fontWeight: '800',
    color: colors.error,
    flexShrink: 1,
  },

  pressed: {
    opacity: 0.8,
  },

  // SIGNATURE

  footer: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
  },

  footerBrand: {
    ...typography.h3,
    color: colors.primary,
  },

  footerText: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
