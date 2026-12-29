import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { ErrorBanner, LoadingSpinner } from '../../components/common';
import TrafficStatusCard from '../../components/transport/TrafficStatusCard';
import WeatherRecommendationCard from '../../components/transport/WeatherRecommendationCard';
import { useAuth } from '../../context/AuthContext';
import { useFavorites } from '../../context/FavoritesContext';
import { useWeather } from '../../context/WeatherContext';
import { getLineById } from '../../data/casablancaLines';
import { colors, radius, spacing, typography } from '../../theme';

const DEFAULT_DISTANCE_KM = 3;
const MAX_PREVIEW = 3;

/** Titre et sous-titre d'un favori, selon que c'est un trajet, un arrêt ou une ligne. */
function getFavoriteTexts(favorite) {
  if (favorite.kind === 'route') {
    const details = [favorite.distanceText, favorite.durationText].filter(Boolean).join(' · ');
    return {
      title: `${favorite.from?.label} → ${favorite.to?.label}`,
      subtitle: details || 'Trajet enregistré',
    };
  }
  if (favorite.kind === 'stop') {
    return { title: favorite.stopName, subtitle: `Arrêt · Ligne ${favorite.lineId}` };
  }

  const line = getLineById(favorite.lineId);
  const lineLabel = `Ligne ${favorite.lineId}`;
  return { title: line?.name || lineLabel, subtitle: lineLabel };
}

// Petit composant pour afficher un favori dans l'aperçu (TP2 : props)
function FavoritePreview({ favorite }) {
  const { title, subtitle } = getFavoriteTexts(favorite);

  return (
    <View style={styles.favoriteCard}>
      <Ionicons name={favorite.kind === 'route' ? 'navigate-outline' : 'bus-outline'} size={20} color={colors.primary} />
      <View style={styles.favoriteText}>
        <Text style={styles.favoriteTitle} numberOfLines={2}>{title}</Text>
        <Text style={styles.favoriteSubtitle}>{subtitle}</Text>
      </View>
    </View>
  );
}

/**
 * Écran Accueil (TP4 : useAuth + useWeather + useFavorites + useMemo).
 */
export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const { weather, recommendation, loading, error, isOfflineFallback, refreshWeather } = useWeather();
  const { routes, stops, isLoading: favoritesLoading } = useFavorites();

  const [refreshError, setRefreshError] = useState('');

  // Premier mot du nom complet (/\s+/ = un ou plusieurs espaces)
  const firstName = typeof user?.fullName === 'string' ? user.fullName.trim().split(/\s+/)[0] : '';

  // Rassemble les trajets et arrêts favoris pour garder les 3 plus récents (TP4 : useMemo)
  const recentFavorites = useMemo(() => {
    const all = [
      ...routes.map((route) => ({ ...route, kind: 'route' })),
      ...stops.map((stop) => ({ ...stop, kind: stop.stopName ? 'stop' : 'line' })),
    ];
    // Un ancien favori peut ne pas avoir de date : il compte alors comme le plus ancien (0)
    const getDate = (favorite) => Number(favorite.addedAt) || 0;
    return all.sort((a, b) => getDate(b) - getDate(a)).slice(0, MAX_PREVIEW);
  }, [routes, stops]);

  // Bouton d'actualisation : si une erreur imprévue remonte, on l'affiche (TP5 : try / catch)
  const handleRefresh = async () => {
    setRefreshError('');
    try {
      await refreshWeather(DEFAULT_DISTANCE_KM);
    } catch {
      setRefreshError("Impossible d'actualiser la météo.");
    }
  };

  const initialLoading = loading && !weather && !recommendation;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {/* En-tête avec prénom et bouton d'actualisation */}
      <View style={styles.header}>
        <View style={styles.greeting}>
          <Text style={styles.city}>Casablanca, Maroc</Text>
          <Text style={styles.title}>{firstName ? `Bonjour, ${firstName}` : 'Bonjour !'}</Text>
          <Text style={styles.subtitle}>Où allons-nous aujourd’hui ?</Text>
        </View>

        <Pressable style={styles.refreshButton} disabled={loading} onPress={handleRefresh}>
          <Ionicons name="refresh-outline" size={22} color={colors.primary} />
        </Pressable>
      </View>

      {/* Carte météo + conseil transport */}
      {initialLoading ? (
        <LoadingSpinner message="Récupération de la météo..." />
      ) : (
        <WeatherRecommendationCard
          weather={weather}
          recommendation={recommendation}
          isOfflineFallback={isOfflineFallback}
        />
      )}

      {/* Erreur imprévue : message et bouton « Réessayer » */}
      {refreshError || (error && !isOfflineFallback) ? (
        <ErrorBanner message={refreshError || error} onRetry={loading ? undefined : handleRefresh} />
      ) : null}

      {/* L'API a échoué ou il n'y a pas de connexion : on explique d'où vient le conseil */}
      {error && isOfflineFallback ? (
        <View style={styles.offlineBox}>
          <Ionicons name="information-circle-outline" size={18} color={colors.offline} />
          <Text style={styles.offlineText}>
            {weather
              ? 'Actualisation impossible : dernière météo enregistrée utilisée.'
              : 'Météo indisponible : conseil basé sur la distance uniquement.'}
          </Text>
        </View>
      ) : null}

      {/* Indicateur Heures de pointe */}
      <TrafficStatusCard recommendation={recommendation} />

      {/* Raccourci vers la recherche d'itinéraire */}
      <Pressable
        style={styles.searchCard}
        onPress={() => navigation.navigate('ItineraireTab', { screen: 'SearchRoute' })}
      >
        <Ionicons name="navigate-outline" size={24} color={colors.onPrimary} />
        <View style={styles.searchText}>
          <Text style={styles.searchTitle}>Rechercher un itinéraire</Text>
          <Text style={styles.searchSubtitle}>Trouvez votre prochain trajet</Text>
        </View>
        <Ionicons name="arrow-forward" size={20} color={colors.onPrimary} />
      </Pressable>

      {/* Aperçu des 3 derniers favoris */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Mes favoris</Text>
        <Pressable onPress={() => navigation.navigate('FavorisTab', { screen: 'Favorites' })}>
          <Text style={styles.seeAll}>Voir tout</Text>
        </Pressable>
      </View>

      {favoritesLoading ? (
        <LoadingSpinner size="small" message="Chargement des favoris..." />
      ) : recentFavorites.length === 0 ? (
        <View style={styles.emptyCard}>
          <Ionicons name="star-outline" size={26} color={colors.primary} />
          <Text style={styles.emptyTitle}>Aucun favori pour le moment</Text>
          <Text style={styles.emptyText}>Retrouvez ici vos trajets, lignes et arrêts enregistrés.</Text>
        </View>
      ) : (
        <View style={styles.favoriteList}>
          {recentFavorites.map((favorite) => (
            <FavoritePreview key={favorite.id} favorite={favorite} />
          ))}
        </View>
      )}
    </ScrollView>
  );
}

// Tous les styles regroupés en bas du fichier
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, paddingBottom: spacing.xxl, gap: spacing.md },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  greeting: { flex: 1 },
  city: { ...typography.caption, color: colors.primary, fontWeight: '600' },
  title: { ...typography.h2, color: colors.text },
  subtitle: { ...typography.body, color: colors.textSecondary },
  refreshButton: {
    width: 42,
    height: 42,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  offlineBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceMuted,
    padding: spacing.sm,
    borderRadius: radius.md,
  },
  offlineText: { ...typography.caption, color: colors.textSecondary, flex: 1 },
  searchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.primary,
    padding: spacing.md,
    borderRadius: radius.lg,
  },
  searchText: { flex: 1 },
  searchTitle: { ...typography.h3, color: colors.onPrimary },
  searchSubtitle: { ...typography.caption, color: colors.primaryLight },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { ...typography.h3, color: colors.text },
  seeAll: { ...typography.label, color: colors.primary },
  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    alignItems: 'center',
    gap: spacing.xs,
  },
  emptyTitle: { ...typography.bodyMedium, color: colors.text },
  emptyText: { ...typography.caption, color: colors.textSecondary, textAlign: 'center' },
  favoriteList: { gap: spacing.sm },
  favoriteCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  favoriteText: { flex: 1 },
  favoriteTitle: { ...typography.bodyMedium, color: colors.text },
  favoriteSubtitle: { ...typography.caption, color: colors.textSecondary },
});
