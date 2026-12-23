import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import LineCard from '../../components/transport/LineCard';
import { CustomButton } from '../../components/common';
import { useFavorites } from '../../context/FavoritesContext';
import { casablancaLines, LINE_TYPES, LINE_TYPE_LABELS } from '../../data/casablancaLines';
import { colors, radius, spacing, typography } from '../../theme';

const FILTERS = [
  { id: 'all', label: 'Tous' },
  ...LINE_TYPES.map((type) => ({ id: type, label: LINE_TYPE_LABELS[type] })),
];

function normalize(value) {
  return String(value || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

/**
 * Écran Lignes & Arrêts (TP4 : FlatList + useState + useMemo + FavoritesContext).
 */
export default function LinesStopsScreen({ navigation }) {
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const { isStopFavorite, toggleStopFavorite } = useFavorites();

  // Filtre localement les lignes selon le type et le texte saisi (TP4 : useMemo)
  const filteredLines = useMemo(() => {
    const search = normalize(query).trim();
    return casablancaLines.filter((line) => {
      if (activeFilter !== 'all' && line.type !== activeFilter) return false;
      if (!search) return true;
      const haystack = normalize([line.code, line.name, LINE_TYPE_LABELS[line.type], ...line.stops].join(' '));
      return haystack.includes(search);
    });
  }, [activeFilter, query]);

  const openLine = (line) => {
    navigation.navigate('RouteDetails', {
      title: `Ligne ${line.code} : ${line.terminus.from} ↔ ${line.terminus.to}`,
      lineId: line.id,
    });
  };

  return (
    <View style={styles.container}>
      {/* Barre de recherche */}
      <View style={styles.searchBar}>
        <Ionicons name="search" size={20} color={colors.textSecondary} />
        <TextInput
          style={styles.searchInput}
          value={query}
          onChangeText={setQuery}
          placeholder="Ligne (T1, BW2…) ou arrêt"
          placeholderTextColor={colors.textSecondary}
          autoCorrect={false}
          autoCapitalize="none"
        />
        {query ? (
          <Pressable onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
          </Pressable>
        ) : null}
      </View>

      {/* Accès à Agences, tarifs & abonnements */}
      <Pressable style={styles.infoBanner} onPress={() => navigation.navigate('AgenciesSubscriptions')}>
        <Ionicons name="business-outline" size={20} color={colors.primary} />
        <View style={styles.infoText}>
          <Text style={styles.infoTitle}>Agences, tarifs & abonnements</Text>
          <Text style={styles.infoSubtitle}>Points de vente, grille tarifaire et abonnements</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
      </Pressable>

      {/* Filtres par mode de transport */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersScroll} contentContainerStyle={styles.filtersRow}>
        {FILTERS.map((filter) => {
          const active = activeFilter === filter.id;
          return (
            <Pressable
              key={filter.id}
              onPress={() => setActiveFilter(filter.id)}
              style={[styles.chip, active && styles.chipActive]}
            >
              <Text style={[styles.chipLabel, active && styles.chipLabelActive]}>{filter.label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Text style={styles.resultCount}>
        {filteredLines.length} ligne{filteredLines.length > 1 ? 's' : ''} trouvée{filteredLines.length > 1 ? 's' : ''}
      </Text>

      {/* Liste des lignes (TP4 : FlatList) */}
      <FlatList
        style={styles.list}
        data={filteredLines}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <LineCard
            line={item}
            isFavorite={isStopFavorite({ lineId: item.id })}
            onPress={openLine}
            onToggleFavorite={(lineId) => toggleStopFavorite({ lineId })}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="bus-outline" size={44} color={colors.textSecondary} />
            <Text style={styles.emptyTitle}>Aucune ligne trouvée</Text>
            {query || activeFilter !== 'all' ? (
              <CustomButton
                title="Réinitialiser les filtres"
                variant="outline"
                onPress={() => {
                  setQuery('');
                  setActiveFilter('all');
                }}
              />
            ) : null}
          </View>
        }
      />
    </View>
  );
}

// Tous les styles regroupés en bas du fichier
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    margin: spacing.md,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.md,
    minHeight: 48,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: { ...typography.body, flex: 1, color: colors.text, paddingVertical: spacing.sm },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.primaryLight,
  },
  infoText: { flex: 1 },
  infoTitle: { ...typography.bodyMedium, color: colors.text },
  infoSubtitle: { ...typography.caption, color: colors.textSecondary },
  filtersScroll: { flexGrow: 0 },
  filtersRow: { paddingHorizontal: spacing.md, gap: spacing.xs, paddingBottom: spacing.xs },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipLabel: { ...typography.caption, color: colors.textSecondary, fontWeight: '600' },
  chipLabelActive: { color: colors.onPrimary },
  resultCount: { ...typography.caption, color: colors.textSecondary, marginHorizontal: spacing.md, marginVertical: spacing.xs },
  list: { flex: 1 },
  listContent: { paddingHorizontal: spacing.md, paddingBottom: spacing.xxl, gap: spacing.sm },
  emptyState: { alignItems: 'center', padding: spacing.xl, gap: spacing.sm },
  emptyTitle: { ...typography.h3, color: colors.text },
});
