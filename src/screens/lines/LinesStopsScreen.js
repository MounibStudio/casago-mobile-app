import React, { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

import LineCard from '../../components/transport/LineCard';
import { CustomButton } from '../../components/common';
import { useFavorites } from '../../context/FavoritesContext';
import { casablancaLines, LINE_TYPES, LINE_TYPE_LABELS } from '../../data/casablancaLines';
import { colors, radius, spacing, typography } from '../../theme';

const ALL_FILTER = 'all';

const FILTERS = [
  { id: ALL_FILTER, label: 'Tous' },
  ...LINE_TYPES.map((type) => ({ id: type, label: LINE_TYPE_LABELS[type] })),
];

/** Minuscule + suppression des accents pour une recherche tolérante. */
function normalize(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Écran 5 : catalogue des lignes et arrêts de Casablanca.
 *
 * Recherche instantanée (numéro de ligne, nom d'arrêt), filtres par mode
 * de transport et favoris partagés via FavoritesContext (#20).
 */
export default function LinesStopsScreen({ navigation }) {
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState(ALL_FILTER);

  const { isStopFavorite, toggleStopFavorite } = useFavorites();

  const filteredLines = useMemo(() => {
    const search = normalize(query).trim();

    return casablancaLines.filter((line) => {
      if (activeFilter !== ALL_FILTER && line.type !== activeFilter) {
        return false;
      }

      if (!search) {
        return true;
      }

      const haystack = normalize(
        [line.code, line.name, LINE_TYPE_LABELS[line.type], ...line.stops].join(' ')
      );
      return haystack.includes(search);
    });
  }, [activeFilter, query]);

  const toggleFavorite = useCallback(
    (lineId) => {
      toggleStopFavorite({ lineId });
    },
    [toggleStopFavorite]
  );

  const openLine = useCallback(
    (line) => {
      navigation.navigate('RouteDetails', {
        title: `Ligne ${line.code} : ${line.terminus.from} ↔ ${line.terminus.to}`,
        lineId: line.id,
      });
    },
    [navigation]
  );

  const renderItem = useCallback(
    ({ item }) => (
      <LineCard
        line={item}
        isFavorite={isStopFavorite({ lineId: item.id })}
        onPress={openLine}
        onToggleFavorite={toggleFavorite}
      />
    ),
    [isStopFavorite, openLine, toggleFavorite]
  );

  const resetFilters = () => {
    setQuery('');
    setActiveFilter(ALL_FILTER);
  };

  const isFiltered = Boolean(query) || activeFilter !== ALL_FILTER;

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <View style={styles.searchBar}>
        <Ionicons name="search" size={20} color={colors.textSecondary} />
        <TextInput
          accessibilityLabel="Rechercher une ligne ou un arrêt"
          style={styles.searchInput}
          value={query}
          onChangeText={setQuery}
          placeholder="Ligne (T1, BW2…) ou arrêt (Nations-Unies…)"
          placeholderTextColor={colors.textSecondary}
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
        />
        {query ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Effacer la recherche"
            hitSlop={8}
            onPress={() => setQuery('')}
          >
            <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
          </Pressable>
        ) : null}
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Agences, tarifs et abonnements"
        onPress={() => navigation.navigate('AgenciesSubscriptions')}
        style={({ pressed }) => [styles.infoBanner, pressed && styles.infoBannerPressed]}
      >
        <View style={styles.infoBannerIcon}>
          <Ionicons name="business-outline" size={22} color={colors.primary} />
        </View>
        <View style={styles.infoBannerText}>
          <Text style={styles.infoBannerTitle}>Agences, tarifs & abonnements</Text>
          <Text style={styles.infoBannerSubtitle}>
            Horaires des agences, grille tarifaire et cartes d'abonnement hors-ligne
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
      </Pressable>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filtersScroll}
        contentContainerStyle={styles.filtersRow}
      >
        {FILTERS.map((filter) => {
          const isActive = activeFilter === filter.id;

          return (
            <Pressable
              key={filter.id}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              onPress={() => setActiveFilter(filter.id)}
              style={[styles.chip, isActive && styles.chipActive]}
            >
              <Text style={[styles.chipLabel, isActive && styles.chipLabelActive]}>
                {filter.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Text style={styles.resultCount}>
        {filteredLines.length} ligne{filteredLines.length > 1 ? 's' : ''} trouvée
        {filteredLines.length > 1 ? 's' : ''}
      </Text>

      <FlatList
        style={styles.list}
        data={filteredLines}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets
        showsVerticalScrollIndicator={false}
        initialNumToRender={8}
        windowSize={7}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="bus-outline" size={48} color={colors.textSecondary} />
            <Text style={styles.emptyTitle}>Aucune ligne trouvée</Text>
            <Text style={styles.emptyText}>
              Essayez un autre numéro de ligne ou le nom d'un arrêt de Casablanca.
            </Text>
            {isFiltered ? (
              <CustomButton
                title="Réinitialiser les filtres"
                variant="outline"
                onPress={resetFilters}
                style={styles.resetButton}
              />
            ) : null}
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    minHeight: 48,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: {
    ...typography.body,
    flex: 1,
    color: colors.text,
    paddingVertical: spacing.sm,
  },
  filtersScroll: {
    flexGrow: 0,
    flexShrink: 0,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    padding: spacing.ms,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.primaryLight,
  },
  infoBannerPressed: {
    opacity: 0.8,
  },
  infoBannerIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
  },
  infoBannerText: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xxs,
  },
  infoBannerTitle: {
    ...typography.bodyMedium,
    fontWeight: '700',
    color: colors.text,
  },
  infoBannerSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  filtersRow: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  chip: {
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipLabel: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  chipLabelActive: {
    color: colors.surface,
  },
  resultCount: {
    ...typography.caption,
    color: colors.textSecondary,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  list: {
    flex: 1,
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
  emptyTitle: {
    ...typography.h3,
    color: colors.text,
    marginTop: spacing.md,
  },
  emptyText: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  resetButton: {
    marginTop: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
});
