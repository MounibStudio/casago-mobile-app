import React, {
  useCallback,
  useMemo,
  useState,
} from 'react';

import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '../../context/AuthContext';
import { useWeather } from '../../context/WeatherContext';
import { useFavorites } from '../../context/FavoritesContext';

import WeatherRecommendationCard from '../../components/transport/WeatherRecommendationCard';
import TrafficStatusCard from '../../components/transport/TrafficStatusCard';

import {
  ErrorBanner,
  FadeInView,
  LoadingSpinner,
} from '../../components/common';

import { getLineById } from '../../data/casablancaLines';

import {
  colors,
  radius,
  spacing,
  typography,
  shadows,
} from '../../theme';

// Distance de référence utilisée sur l'accueil.
const DEFAULT_DISTANCE_KM = 3;

// Nombre maximum de favoris dans l'aperçu.
const MAX_PREVIEW = 3;

function FavoritePreview({ favorite }) {
  const isRoute = favorite.kind === 'route';

  const line = isRoute
    ? null
    : getLineById(favorite.lineId);

  const title = isRoute
    ? `${favorite.from?.label} → ${favorite.to?.label}`
    : favorite.stopName ||
      line?.name ||
      `Ligne ${favorite.lineId}`;

  const subtitle = isRoute
    ? [
        favorite.distanceText,
        favorite.durationText,
      ].filter(Boolean).join(' · ') ||
      'Trajet enregistré'
    : favorite.stopName
      ? `Arrêt · Ligne ${favorite.lineId}`
      : `Ligne ${favorite.lineId}`;

  return (
    <View style={styles.favoritePreview}>
      <View style={styles.favoriteIcon}>
        <Ionicons
          name={
            isRoute
              ? 'navigate-outline'
              : 'bus-outline'
          }
          size={22}
          color={colors.primary}
        />
      </View>

      <View style={styles.favoriteContent}>
        <Text
          style={styles.favoriteTitle}
          numberOfLines={2}
        >
          {title}
        </Text>

        <Text style={styles.favoriteSubtitle}>
          {subtitle}
        </Text>
      </View>
    </View>
  );
}

/**
 * Tableau de bord principal CasaGo.
 *
 * Réutilise les contextes Auth, Weather et Favorites.
 */
export default function HomeScreen({ navigation }) {
  const { user } = useAuth();

  const {
    weather,
    recommendation,
    loading,
    error,
    isOfflineFallback,
    refreshWeather,
  } = useWeather();

  const {
    routes,
    stops,
    isLoading: favoritesLoading,
  } = useFavorites();

  const [refreshError, setRefreshError] =
    useState(null);

  const firstName =
    typeof user?.fullName === 'string'
      ? user.fullName.trim().split(/\s+/)[0]
      : '';

  // Regroupe les favoris et conserve
  // les trois plus récents.
  const recentFavorites = useMemo(() => {
    const routeItems = routes.map((route) => ({
      ...route,
      kind: 'route',
    }));

    const stopItems = stops.map((stop) => ({
      ...stop,
      kind: stop.stopName ? 'stop' : 'line',
    }));

    return [...routeItems, ...stopItems]
      .sort(
        (a, b) =>
          (Number(b.addedAt) || 0) -
          (Number(a.addedAt) || 0)
      )
      .slice(0, MAX_PREVIEW);
  }, [routes, stops]);

  const handleRefresh = useCallback(async () => {
    setRefreshError(null);

    try {
      await refreshWeather(DEFAULT_DISTANCE_KM);
    } catch {
      setRefreshError(
        "Impossible d'actualiser la météo."
      );
    }
  }, [refreshWeather]);

  const openSearch = useCallback(() => {
    navigation.navigate('ItineraireTab', {
      screen: 'SearchRoute',
    });
  }, [navigation]);

  const openFavorites = useCallback(() => {
    navigation.navigate('FavorisTab', {
      screen: 'Favorites',
    });
  }, [navigation]);

  const initialLoading =
    loading && !weather && !recommendation;

  return (
    <SafeAreaView
      style={styles.screen}
      edges={['left', 'right']}
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={
              loading && !initialLoading
            }
            onRefresh={handleRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        {/* Salutation */}
        <FadeInView style={styles.header}>
          <View style={styles.greeting}>
            <View style={styles.cityRow}>
              <Ionicons
                name="location-outline"
                size={16}
                color={colors.primary}
              />

              <Text style={styles.city}>
                Casablanca, Maroc
              </Text>
            </View>

            <Text style={styles.title}>
              {firstName
                ? `Bonjour, ${firstName}`
                : 'Bonjour !'}
            </Text>

            <Text style={styles.subtitle}>
              Où allons-nous aujourd’hui ?
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Actualiser la météo"
            accessibilityState={{
              disabled: loading,
              busy: loading,
            }}
            disabled={loading}
            onPress={handleRefresh}
            style={({ pressed }) => [
              styles.refreshButton,
              pressed && styles.pressed,
              loading && styles.disabled,
            ]}
          >
            <Ionicons
              name="refresh-outline"
              size={23}
              color={colors.primary}
            />
          </Pressable>
        </FadeInView>

        {/* Météo et recommandation */}
        <FadeInView delay={70}>
          {initialLoading ? (
            <View style={styles.loadingCard}>
              <LoadingSpinner
                message="Récupération de la météo..."
                style={styles.inlineSpinner}
              />
            </View>
          ) : (
            <WeatherRecommendationCard
              weather={weather}
              recommendation={recommendation}
              isOfflineFallback={isOfflineFallback}
            />
          )}
        </FadeInView>

        {/* Gestion des erreurs */}
        {(refreshError || (error && !isOfflineFallback)) ? (
          <ErrorBanner
            message={refreshError || error}
            onRetry={
              loading ? undefined : handleRefresh
            }
          />
        ) : null}

        {error && isOfflineFallback ? (
          <View
            style={styles.offlineNotice}
            accessibilityLiveRegion="polite"
          >
            <Ionicons
              name="information-circle-outline"
              size={20}
              color={colors.offline}
            />

            <Text style={styles.offlineText}>
              {weather
                ? "Actualisation impossible : dernière météo enregistrée utilisée."
                : "Météo indisponible : conseil basé sur la distance uniquement."}
            </Text>
          </View>
        ) : null}

        {/* Estimation du trafic Casablanca */}
        <FadeInView delay={110}>
          <TrafficStatusCard
            recommendation={recommendation}
          />
        </FadeInView>

        {/* Recherche d'itinéraire */}
        <FadeInView delay={140}>
          <Pressable
            onPress={openSearch}
            accessibilityRole="button"
            accessibilityLabel="Rechercher un itinéraire"
            style={({ pressed }) => [
              styles.searchCard,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.searchIcon}>
              <Ionicons
                name="navigate-outline"
                size={25}
                color={colors.onPrimary}
              />
            </View>

            <View style={styles.searchContent}>
              <Text style={styles.searchTitle}>
                Rechercher un itinéraire
              </Text>

              <Text style={styles.searchSubtitle}>
                Trouvez votre prochain trajet
              </Text>
            </View>

            <Ionicons
              name="arrow-forward"
              size={22}
              color={colors.onPrimary}
            />
          </Pressable>
        </FadeInView>

        {/* Aperçu des favoris */}
        <FadeInView delay={210}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Mes favoris
            </Text>

            <Pressable
              onPress={openFavorites}
              accessibilityRole="button"
              accessibilityLabel="Voir tous les favoris"
              style={styles.seeAll}
            >
              <Text style={styles.seeAllText}>
                Voir tout
              </Text>

              <Ionicons
                name="chevron-forward"
                size={17}
                color={colors.primary}
              />
            </Pressable>
          </View>

          {favoritesLoading ? (
            <LoadingSpinner
              size="small"
              message="Chargement des favoris..."
              style={styles.inlineSpinner}
            />
          ) : recentFavorites.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons
                name="star-outline"
                size={29}
                color={colors.primary}
              />

              <Text style={styles.emptyTitle}>
                Aucun favori pour le moment
              </Text>

              <Text style={styles.emptyText}>
                Retrouvez ici vos trajets,
                lignes et arrêts enregistrés.
              </Text>
            </View>
          ) : (
            <View style={styles.favoriteList}>
              {recentFavorites.map((favorite) => (
                <FavoritePreview
                  key={favorite.id}
                  favorite={favorite}
                />
              ))}
            </View>
          )}
        </FadeInView>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },

  scroll: {
    flex: 1,
  },

  content: {
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
    padding: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.ml,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },

  greeting: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xs,
  },

  cityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },

  city: {
    ...typography.label,
    color: colors.primary,
  },

  title: {
    ...typography.h1,
    color: colors.text,
  },

  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
  },

  refreshButton: {
    width: 48,
    height: 48,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  loadingCard: {
    minHeight: 220,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    justifyContent: 'center',
  },

  inlineSpinner: {
    flex: 0,
  },

  offlineNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceMuted,
    padding: spacing.ms,
    borderRadius: radius.md,
  },

  offlineText: {
    ...typography.caption,
    color: colors.offline,
    flex: 1,
  },

  searchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
    padding: spacing.md,
    minHeight: 80,
    ...shadows.accentGlow,
  },

  searchIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.glassBg,
    alignItems: 'center',
    justifyContent: 'center',
  },

  searchContent: {
    flex: 1,
    minWidth: 0,
  },

  searchTitle: {
    ...typography.bodyMedium,
    fontWeight: '700',
    color: colors.onPrimary,
  },

  searchSubtitle: {
    ...typography.caption,
    color: colors.onPrimary,
    opacity: 0.9,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },

  sectionTitle: {
    ...typography.h2,
    color: colors.text,
    flexShrink: 1,
  },

  seeAll: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
    gap: spacing.xs,
  },

  seeAllText: {
    ...typography.label,
    color: colors.primary,
  },

  favoriteList: {
    gap: spacing.sm,
  },

  favoritePreview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.ms,
    borderRadius: radius.lg,
  },

  favoriteIcon: {
    width: 46,
    height: 46,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  favoriteContent: {
    flex: 1,
    minWidth: 0,
  },

  favoriteTitle: {
    ...typography.bodyMedium,
    color: colors.text,
  },

  favoriteSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },

  emptyCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },

  emptyTitle: {
    ...typography.bodyMedium,
    color: colors.text,
    textAlign: 'center',
  },

  emptyText: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
  },

  pressed: {
    opacity: 0.85,
  },

  disabled: {
    opacity: 0.5,
  },
});