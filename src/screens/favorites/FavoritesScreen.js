import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import FavoriteItemCard from '../../components/transport/FavoriteItemCard';
import { CustomButton, LoadingSpinner } from '../../components/common';
import { useFavorites } from '../../context/FavoritesContext';
import { getLineById } from '../../data/casablancaLines';
import { colors, radius, spacing, typography } from '../../theme';

const SEGMENTS = [
  { id: 'routes', label: 'Trajets', icon: 'navigate-outline' },
  { id: 'stops', label: 'Arrêts & Lignes', icon: 'star-outline' },
];

const EMPTY_STATES = {
  routes: {
    title: 'Aucun trajet enregistré',
    text: "Calculez un itinéraire puis touchez l'étoile pour le retrouver ici hors-ligne.",
    action: 'Rechercher un itinéraire',
    target: 'ItineraireTab',
  },
  stops: {
    title: 'Aucune ligne enregistrée',
    text: "Touchez l'étoile d'une ligne dans l'onglet Lignes pour la garder sous la main.",
    action: 'Voir les lignes',
    target: 'LignesTab',
  },
};

/** Titre de l'écran Détails quand on ouvre une ligne ou un arrêt favori. */
function getLineTitle({ lineId, stopName }) {
  if (stopName) return `Arrêt ${stopName} · Ligne ${lineId}`;
  const line = getLineById(lineId);
  return line ? `Ligne ${line.code} : ${line.terminus.from} ↔ ${line.terminus.to}` : `Ligne ${lineId}`;
}

/**
 * Écran Favoris consultable 100 % hors-ligne (TP4 : FlatList + FavoritesContext).
 */
export default function FavoritesScreen({ navigation }) {
  const { routes, stops, isLoading, removeFavorite } = useFavorites();
  const [segment, setSegment] = useState('routes');

  // « kind » indique à la carte quoi afficher : un trajet, un arrêt ou une ligne
  const routeItems = useMemo(() => routes.map((route) => ({ ...route, kind: 'route' })), [routes]);
  const stopItems = useMemo(
    () => stops.map((stop) => ({ ...stop, kind: stop.stopName ? 'stop' : 'line' })),
    [stops]
  );

  const items = segment === 'routes' ? routeItems : stopItems;
  const emptyState = EMPTY_STATES[segment];

  // Ouvre le détail du trajet ou de la ligne favorite (TP3 : navigate avec paramètres)
  const openFavorite = (favorite) => {
    if (favorite.kind === 'route') {
      navigation.navigate('RouteDetails', {
        title: `${favorite.from.label} → ${favorite.to.label}`,
        favoriteRoute: favorite,
      });
      return;
    }

    navigation.navigate('RouteDetails', {
      title: getLineTitle(favorite),
      lineId: favorite.lineId,
      stopName: favorite.stopName,
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Mes favoris</Text>
        <View style={styles.offlineBanner}>
          <Ionicons name="cloud-offline-outline" size={18} color={colors.success} />
          <Text style={styles.offlineText}>Disponible hors-ligne · enregistrés sur cet appareil</Text>
        </View>
      </View>

      {/* Sélecteur Trajets / Arrêts & Lignes */}
      <View style={styles.segmentBar}>
        {SEGMENTS.map((item) => {
          const active = segment === item.id;
          const count = item.id === 'routes' ? routeItems.length : stopItems.length;

          return (
            <Pressable
              key={item.id}
              onPress={() => setSegment(item.id)}
              style={[styles.segment, active && styles.segmentActive]}
            >
              <Ionicons name={item.icon} size={18} color={active ? colors.onPrimary : colors.textSecondary} />
              <Text style={[styles.segmentLabel, active && styles.segmentLabelActive]}>
                {item.label} ({count})
              </Text>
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
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <FavoriteItemCard favorite={item} onPress={openFavorite} onRemove={removeFavorite} />
          )}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>{emptyState.title}</Text>
              <Text style={styles.emptyText}>{emptyState.text}</Text>
              <CustomButton
                title={emptyState.action}
                variant="outline"
                onPress={() => navigation.navigate(emptyState.target)}
              />
            </View>
          }
        />
      )}
    </View>
  );
}

// Tous les styles regroupés en bas du fichier
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { padding: spacing.md, paddingBottom: spacing.sm, gap: spacing.xs },
  title: { ...typography.h2, color: colors.text },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.successLight,
    padding: spacing.sm,
    borderRadius: radius.md,
  },
  offlineText: { ...typography.caption, color: colors.success, fontWeight: '600', flex: 1 },
  segmentBar: {
    flexDirection: 'row',
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm,
    padding: 4,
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
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
  },
  segmentActive: { backgroundColor: colors.primary },
  segmentLabel: { ...typography.caption, color: colors.textSecondary, fontWeight: '700' },
  segmentLabelActive: { color: colors.onPrimary },
  list: { flex: 1 },
  listContent: { paddingHorizontal: spacing.md, paddingBottom: spacing.xxl, gap: spacing.sm },
  emptyState: { alignItems: 'center', padding: spacing.xl, gap: spacing.md },
  emptyTitle: { ...typography.h3, color: colors.text, textAlign: 'center' },
  emptyText: { ...typography.body, color: colors.textSecondary, textAlign: 'center' },
});
