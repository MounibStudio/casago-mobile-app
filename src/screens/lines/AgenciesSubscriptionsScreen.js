import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import {
  CONTACTS,
  PRICING_AND_SUBSCRIPTIONS_NOTES,
  SERVICE_LABELS,
  filterAgencies,
  getPricingByMode,
  getSubscriptions,
} from '../../data/agenciesAndPricing';
import { colors, radius, spacing, typography } from '../../theme';

const SEGMENTS = [
  { id: 'agencies', label: 'Agences' },
  { id: 'pricing', label: 'Tarifs' },
  { id: 'subscriptions', label: 'Abonnements' },
];

const AGENCY_FILTERS = [
  { id: 'all', label: 'Tous' },
  { id: 'tramway', label: 'Tramway' },
  { id: 'busway', label: 'Busway' },
  { id: 'bus', label: 'Casabus' },
];

const SUBSCRIPTION_NETWORKS = [
  { id: 'all', label: 'Tous réseaux' },
  { id: 'tramway', label: 'Tramway & Busway' },
  { id: 'bus', label: 'Casabus' },
];

const SUBSCRIPTION_PROFILES = [
  { id: 'all', label: 'Tous publics' },
  { id: 'public', label: 'Tout public' },
  { id: 'student', label: 'Étudiant' },
  { id: 'company', label: 'Entreprise' },
];

// Composant commun pour afficher une ligne de filtres (TP2 : props)
function FilterRow({ items, selectedId, onSelect }) {
  return (
    <View style={styles.chipsRow}>
      {items.map((item) => {
        const active = selectedId === item.id;
        return (
          <Pressable
            key={item.id}
            onPress={() => onSelect(item.id)}
            style={[styles.chip, active && styles.chipActive]}
          >
            <Text style={[styles.chipLabel, active && styles.chipLabelActive]}>{item.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/**
 * Écran Agences, tarifs & abonnements hors-ligne (TP2 + TP4 : useState + useMemo).
 */
export default function AgenciesSubscriptionsScreen() {
  const [segment, setSegment] = useState('agencies');
  const [agencyQuery, setAgencyQuery] = useState('');
  const [agencyNetwork, setAgencyNetwork] = useState('all');
  const [subscriptionNetwork, setSubscriptionNetwork] = useState('all');
  const [subscriptionProfile, setSubscriptionProfile] = useState('all');

  // Données locales filtrées ; « all » signifie « pas de filtre » (TP4 : useMemo)
  const agencies = useMemo(
    () => filterAgencies({ network: agencyNetwork === 'all' ? undefined : agencyNetwork, query: agencyQuery }),
    [agencyNetwork, agencyQuery]
  );

  const tramwayPricing = useMemo(() => getPricingByMode('tramway'), []);
  const busPricing = useMemo(() => getPricingByMode('bus'), []);
  const taxiPricing = useMemo(() => getPricingByMode('taxi'), []);

  const subscriptions = useMemo(
    () =>
      getSubscriptions({
        network: subscriptionNetwork === 'all' ? undefined : subscriptionNetwork,
        profile: subscriptionProfile === 'all' ? undefined : subscriptionProfile,
      }),
    [subscriptionNetwork, subscriptionProfile]
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Agences, tarifs & abonnements</Text>
        <Text style={styles.subtitle}>Infos officielles disponibles hors-ligne</Text>
      </View>

      {/* Onglets internes Agences / Tarifs / Abonnements */}
      <View style={styles.segmentBar}>
        {SEGMENTS.map((item) => {
          const active = segment === item.id;
          return (
            <Pressable
              key={item.id}
              onPress={() => setSegment(item.id)}
              style={[styles.segment, active && styles.segmentActive]}
            >
              <Text style={[styles.segmentLabel, active && styles.segmentLabelActive]}>{item.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {segment === 'agencies' ? (
          <>
            <View style={styles.searchBar}>
              <Ionicons name="search" size={18} color={colors.textSecondary} />
              <TextInput
                style={styles.searchInput}
                value={agencyQuery}
                onChangeText={setAgencyQuery}
                placeholder="Quartier ou agence (Maârif, Anoual…)"
                placeholderTextColor={colors.textSecondary}
              />
              {agencyQuery ? (
                <Pressable onPress={() => setAgencyQuery('')}>
                  <Ionicons name="close-circle" size={18} color={colors.textSecondary} />
                </Pressable>
              ) : null}
            </View>

            <FilterRow items={AGENCY_FILTERS} selectedId={agencyNetwork} onSelect={setAgencyNetwork} />
            <Text style={styles.count}>{agencies.length} agence(s)</Text>

            {agencies.map((agency) => (
              <View key={agency.id} style={styles.card}>
                <Text style={styles.cardTitle}>{agency.name}</Text>
                <Text style={styles.meta}>{agency.district} · {agency.networks.join(', ')}</Text>
                <Text style={styles.bodyText}>Adresse : {agency.address}</Text>
                <Text style={styles.bodyText}>Horaires : {agency.hours}</Text>
                <Text style={styles.bodyText}>Tél : {agency.phone}</Text>
                <Text style={styles.note}>
                  Services : {agency.services.map((s) => SERVICE_LABELS[s] || s).join(', ')}
                </Text>
              </View>
            ))}

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Service client</Text>
              {CONTACTS.map((contact) => (
                <View key={contact.id} style={styles.block}>
                  <Text style={styles.blockTitle}>{contact.name}</Text>
                  <Text style={styles.bodyText}>{contact.phone} · {contact.hours}</Text>
                </View>
              ))}
            </View>
          </>
        ) : null}

        {segment === 'pricing' ? (
          <>
            {[
              { title: 'Tramway & Busway', items: tramwayPricing },
              { title: 'Casabus', items: busPricing },
              { title: 'Petit Taxi (indicatif)', items: taxiPricing },
            ].map((group) => (
              <View key={group.title} style={styles.group}>
                <Text style={styles.sectionTitle}>{group.title}</Text>
                {group.items.map((item) => (
                  <View key={item.id} style={styles.card}>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                    <Text style={styles.price}>{item.priceLabel}</Text>
                    <Text style={styles.bodyText}>{item.details}</Text>
                    {item.note ? <Text style={styles.note}>{item.note}</Text> : null}
                  </View>
                ))}
              </View>
            ))}

            <View style={styles.card}>
              {PRICING_AND_SUBSCRIPTIONS_NOTES.map((note) => (
                <Text key={note} style={styles.note}>• {note}</Text>
              ))}
            </View>
          </>
        ) : null}

        {segment === 'subscriptions' ? (
          <>
            <FilterRow items={SUBSCRIPTION_NETWORKS} selectedId={subscriptionNetwork} onSelect={setSubscriptionNetwork} />
            <FilterRow items={SUBSCRIPTION_PROFILES} selectedId={subscriptionProfile} onSelect={setSubscriptionProfile} />
            <Text style={styles.count}>{subscriptions.length} formule(s)</Text>

            {subscriptions.map((item) => (
              <View key={item.id} style={styles.card}>
                <Text style={styles.cardTitle}>{item.name}</Text>
                <Text style={styles.price}>{item.priceLabel}</Text>
                <Text style={styles.bodyText}>Validité : {item.validity}</Text>
                <Text style={styles.bodyText}>Conditions : {item.eligibility}</Text>
                <Text style={styles.blockTitle}>Pièces à fournir :</Text>
                {item.documents.map((doc, i) => (
                  <Text key={`${item.id}-doc-${i}`} style={styles.note}>• {doc}</Text>
                ))}
                <Text style={styles.blockTitle}>Démarches :</Text>
                {item.steps.map((step, i) => (
                  <Text key={`${item.id}-step-${i}`} style={styles.note}>{i + 1}. {step}</Text>
                ))}
              </View>
            ))}
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

// Tous les styles regroupés en bas du fichier
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { padding: spacing.md, paddingBottom: spacing.xs },
  title: { ...typography.h2, color: colors.text },
  subtitle: { ...typography.caption, color: colors.success, fontWeight: '600' },
  segmentBar: {
    flexDirection: 'row',
    margin: spacing.md,
    marginVertical: spacing.sm,
    padding: 4,
    backgroundColor: colors.surface,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
  },
  segment: { flex: 1, alignItems: 'center', paddingVertical: spacing.sm, borderRadius: radius.full },
  segmentActive: { backgroundColor: colors.primary },
  segmentLabel: { ...typography.caption, color: colors.textSecondary, fontWeight: '700' },
  segmentLabelActive: { color: colors.onPrimary },
  scroll: { flex: 1 },
  content: { paddingHorizontal: spacing.md, paddingBottom: spacing.xxl, gap: spacing.sm },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    minHeight: 46,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: { ...typography.body, flex: 1, color: colors.text },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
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
  count: { ...typography.caption, color: colors.textSecondary },
  group: { gap: spacing.sm },
  sectionTitle: { ...typography.h3, color: colors.text, marginTop: spacing.xs },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.xs,
  },
  cardTitle: { ...typography.bodyMedium, color: colors.text, fontWeight: '700' },
  price: { ...typography.h3, color: colors.primary },
  meta: { ...typography.caption, color: colors.primary, fontWeight: '600' },
  bodyText: { ...typography.body, color: colors.text },
  note: { ...typography.caption, color: colors.textSecondary },
  block: { marginTop: spacing.xs },
  blockTitle: { ...typography.label, color: colors.text, marginTop: spacing.xs },
});
