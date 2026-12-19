import React, { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

import FavoriteItemCard from '../../components/transport/FavoriteItemCard';
import { CustomButton, LoadingSpinner } from '../../components/common';
import FadeInView from '../../components/common/FadeInView';
import { useFavorites } from '../../context/FavoritesContext';
import { getLineById } from '../../data/casablancaLines';
import { colors, radius, spacing, typography } from '../../theme';

const SEGMENTS = [
  { id: 'routes', label: 'Trajets', icon: 'navigate-outline' },
  { id: 'stops', label: 'Arrêts & Lignes', icon: 'star-outline' },
];

const EMPTY_STATES = {
  routes: {
    icon: 'navigate-outline',
    title: 'Aucun trajet enregistré',
    text: "Calculez un itinéraire puis touchez l'étoile pour le retrouver ici, même hors-ligne.",
    action: 'Rechercher un itinéraire',
    target: 'ItineraireTab',
  },
  stops: {
    icon: 'star-outline',
    title: 'Aucune ligne enregistrée',
    text: "Touchez l'étoile d'une ligne dans l'onglet Lignes pour la garder sous la main.",
    action: 'Voir les lignes',
    target: 'LignesTab',
  },
};

/**
 * Ecran 7 : favoris hors-ligne (trajets et lignes/arrets).
 *
 * Toutes les donnees viennent de FavoritesContext / AsyncStorage :
 * aucune requete reseau, l'ecran reste consultable sans connexion.
 */
export default function FavoritesScreen({ navigation }) {
  const {
    routes,
    stops,
    isLoading,
    removeFavorite,
  } = useFavorites();

  const [segment, setSegment] = useState('routes');

  const routeItems = useMemo(
    () => routes.map((route) => ({ ...route, kind: 'route' })),
    [routes]
  );

  const stopItems = useMemo(
    () =>
      stops.map((stop) => ({
        ...stop,
        kind: stop.stopName ? 'stop' : 'line',
      })),
    [stops]
  );

  const items = segment === 'routes' ? routeItems : stopItems;
  const emptyState = EMPTY_STATES[segment];

  const openFavorite = useCallback(
    (favorite) => {
      if (favorite.kind === 'route') {
        navigation.navigate('RouteDetails', {
          title: `${favorite.from.label} → ${favorite.to.label}`,
          favoriteRoute: favorite,
        });
        return;
      }

      const line = getLineById(favorite.lineId);

      if (favorite.kind === 'stop') {
        navigation.navigate('RouteDetails', {
          title: `Arrêt ${favorite.stopName} · Ligne ${favorite.lineId}`,
          lineId: favorite.lineId,
          stopName: favorite.stopName,
        });
        return;
      }

      navigation.navigate('RouteDetails', {
        title: line
          ? `Ligne ${line.code} : ${line.terminus.from} ↔ ${line.terminus.to}`
          : `Ligne ${favorite.lineId}`,
        lineId: favorite.lineId,
      });
    },
    [navigation]
  );

  const renderItem = useCallback(
    ({ item }) => (
      <FavoriteItemCard
        favorite={item}
        onPress={openFavorite}
        onRemove={removeFavorite}
      />
    ),
    [openFavorite, removeFavorite]
  );

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <FadeInView style={styles.header}>
        <Text style={styles.title}>Mes favoris</Text>

        <View
          style={styles.offlineBanner}
          accessibilityRole="summary"
          accessibilityLabel="Disponible hors-ligne. Vos favoris sont enregistrés sur cet appareil et restent consultables sans connexion."
        >
          <Ionicons name="cloud-offline-outline" size={20} color={colors.success} />
          <View style={styles.offlineBannerText}>
            <Text style={styles.offlineBannerTitle}>Disponible hors-ligne</Text>
            <Text style={styles.offlineBannerSubtitle}>
              Enregistrés sur cet appareil · consultables sans connexion
            </Text>
          </View>
        </View>
      </FadeInView>

      <View style={styles.segmentBar} accessibilityRole="tablist">
        {SEGMENTS.map((item) => {
          const isActive = segment === item.id;
          const count = item.id === 'routes' ? routeItems.length : stopItems.length;

          return (
            <Pressable
              key={item.id}
              accessibilityRole="tab"
              accessibilityLabel={`${item.label}, ${count} favori${count > 1 ? 's' : ''}`}
              accessibilityState={{ selected: isActive }}
              onPress={() => setSegment(item.id)}
              style={[styles.segment, isActive && styles.segmentActive]}
            >
              <Ionicons
                name={item.icon}
                size={18}
                color={isActive ? colors.onPrimary : colors.textSecondary}
              />

              <Text
                style={[styles.segmentLabel, isActive && styles.segmentLabelActive]}
                numberOfLines={1}
              >
                {item.label}
              </Text>

              <View style={[styles.countPill, isActive && styles.countPillActive]}>
                <Text style={[styles.countText, isActive && styles.countTextActive]}>
                  {count}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      {isLoading ? (
        <LoadingSpinner message="Chargement de vos favoris..." />
      ) : (
        <FlatList
          style={styles.list}
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                <Ionicons name={emptyState.icon} size={34} color={colors.primary} />
              </View>

              <Text style={styles.emptyTitle}>{emptyState.title}</Text>
              <Text style={styles.emptyText}>{emptyState.text}</Text>

              <CustomButton
                title={emptyState.action}
                variant="outline"
                onPress={() => navigation.navigate(emptyState.target)}
                style={styles.emptyButton}
              />
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  header: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },

  title: {
    ...typography.h2,
    color: colors.text,
  },

  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
    padding: spacing.ms,
    backgroundColor: colors.successLight,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.success,
  },

  offlineBannerText: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xxs,
  },

  offlineBannerTitle: {
    ...typography.label,
    color: colors.success,
  },

  offlineBannerSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },

  list: {
    flex: 1,
  },

  segmentBar: {
    flexDirection: 'row',
    gap: spacing.xxs,
    marginHorizontal: spacing.md,
    marginVertical: spacing.sm,
    padding: spacing.xxs,
    backgroundColor: colors.surface,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
  },

  segment: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    minHeight: 44,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.full,
  },

  segmentActive: {
    backgroundColor: colors.primary,
  },

  segmentLabel: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.textSecondary,
    flexShrink: 1,
  },

  segmentLabelActive: {
    color: colors.onPrimary,
  },

  countPill: {
    minWidth: 22,
    paddingHorizontal: spacing.xs,
    paddingVertical: 1,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
  },

  countPillActive: {
    backgroundColor: colors.primaryDark,
  },

  countText: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.textSecondary,
  },

  countTextActive: {
    color: colors.onPrimary,
  },

  listContent: {
    flexGrow: 1,
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xl,
  },

  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
  },

  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
  },

  emptyTitle: {
    ...typography.h3,
    color: colors.text,
    marginTop: spacing.md,
    textAlign: 'center',
  },

  emptyText: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
  },

  emptyButton: {
    marginTop: spacing.lg,
  },
});
