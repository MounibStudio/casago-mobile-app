import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  AGENCIES,
  CONTACTS,
  NETWORK_LABELS,
  NETWORK_SHORT_LABELS,
  PRICING_AND_SUBSCRIPTIONS_NOTES,
  SERVICE_LABELS,
  SUBSCRIPTIONS,
  filterAgencies,
  getPricingByMode,
  getSubscriptions,
} from '../../data/agenciesAndPricing';
import { colors, radius, spacing, typography } from '../../theme';

const SEGMENTS = [
  { id: 'agencies', label: 'Agences', icon: 'business-outline' },
  { id: 'pricing', label: 'Tarifs', icon: 'pricetag-outline' },
  { id: 'subscriptions', label: 'Abonnements', icon: 'card-outline' },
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

const NETWORK_COLORS = {
  tramway: colors.transport.tramway,
  busway: colors.transport.busway,
  bus: colors.transport.bus,
};

function normalize(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function NetworkBadges({ networks }) {
  return (
    <View style={styles.badgesRow}>
      {networks.map((network) => (
        <View
          key={network}
          style={[styles.networkBadge, { backgroundColor: NETWORK_COLORS[network] || colors.primary }]}
        >
          <Text style={styles.networkBadgeText}>
            {NETWORK_SHORT_LABELS[network] || NETWORK_LABELS[network] || network}
          </Text>
        </View>
      ))}
    </View>
  );
}

function SectionTitle({ icon, title, subtitle }) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionIcon}>
        <Ionicons name={icon} size={20} color={colors.primary} />
      </View>
      <View style={styles.sectionHeaderText}>
        <Text accessibilityRole="header" style={styles.sectionTitle}>
          {title}
        </Text>
        {subtitle ? <Text style={styles.sectionSubtitle}>{subtitle}</Text> : null}
      </View>
    </View>
  );
}

function AgencyCard({ agency }) {
  return (
    <View style={styles.card}>
      <View style={styles.cardTopRow}>
        <Text style={styles.cardTitle}>{agency.name}</Text>
        <NetworkBadges networks={agency.networks} />
      </View>

      <Text style={styles.district}>{agency.district}</Text>

      <View style={styles.infoRow}>
        <Ionicons name="location-outline" size={18} color={colors.primary} />
        <Text style={styles.infoText}>{agency.address}</Text>
      </View>

      <View style={styles.infoRow}>
        <Ionicons name="time-outline" size={18} color={colors.primary} />
        <Text style={styles.infoText}>{agency.hours}</Text>
      </View>

      <View style={styles.infoRow}>
        <Ionicons name="call-outline" size={18} color={colors.primary} />
        <Text style={styles.infoText}>{agency.phone}</Text>
      </View>

      {agency.lines?.length > 0 ? (
        <View style={styles.infoRow}>
          <Ionicons name="train-outline" size={18} color={colors.primary} />
          <Text style={styles.infoText}>Lignes à proximité : {agency.lines.join(', ')}</Text>
        </View>
      ) : null}

      <View style={styles.servicesWrap}>
        {agency.services.map((service) => (
          <View key={service} style={styles.serviceChip}>
            <Text style={styles.serviceChipText}>
              {SERVICE_LABELS[service] || service}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function PricingCard({ item }) {
  return (
    <View style={styles.card}>
      <View style={styles.cardTopRow}>
        <Text style={styles.cardTitle}>{item.title}</Text>
        {item.indicative ? (
          <View style={styles.indicativeBadge}>
            <Text style={styles.indicativeBadgeText}>Indicatif</Text>
          </View>
        ) : null}
      </View>

      <Text style={styles.price}>{item.priceLabel}</Text>
      <Text style={styles.bodyText}>{item.details}</Text>
      {item.note ? <Text style={styles.note}>{item.note}</Text> : null}
      <Text style={styles.source}>{item.network} · {item.source}</Text>
    </View>
  );
}

function SubscriptionCard({ item }) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{item.name}</Text>

      <NetworkBadges networks={item.networks} />

      <Text style={styles.price}>{item.priceLabel}</Text>

      {item.cardFee > 0 ? (
        <Text style={styles.note}>
          + {item.cardFee} DH de frais de création de carte (valable {item.cardValidity})
        </Text>
      ) : item.cardFee === 0 ? (
        <Text style={styles.note}>Frais de carte inclus</Text>
      ) : null}

      <View style={styles.block}>
        <Text style={styles.blockTitle}>Validité</Text>
        <Text style={styles.bodyText}>{item.validity}</Text>
      </View>

      <View style={styles.block}>
        <Text style={styles.blockTitle}>Critères / éligibilité</Text>
        <Text style={styles.bodyText}>{item.eligibility}</Text>
      </View>

      <View style={styles.block}>
        <Text style={styles.blockTitle}>Pièces à fournir</Text>
        {item.documents.map((doc, index) => (
          <View key={`${item.id}-doc-${index}`} style={styles.checkRow}>
            <Ionicons name="checkmark-circle-outline" size={18} color={colors.success} />
            <Text style={styles.checkText}>{doc}</Text>
          </View>
        ))}
      </View>

      <View style={styles.block}>
        <Text style={styles.blockTitle}>Démarches</Text>
        {item.steps.map((step, index) => (
          <Text key={`${item.id}-step-${index}`} style={styles.stepText}>
            {index + 1}. {step}
          </Text>
        ))}
      </View>

      <View style={styles.block}>
        <Text style={styles.blockTitle}>Où recharger</Text>
        <Text style={styles.bodyText}>{item.recharge.join(' · ')}</Text>
      </View>

      <View style={styles.block}>
        <Text style={styles.blockTitle}>Conditions</Text>
        <Text style={styles.bodyText}>{item.conditions}</Text>
      </View>

      <Text style={styles.source}>{item.source}</Text>
    </View>
  );
}

export default function AgenciesSubscriptionsScreen() {
  const [segment, setSegment] = useState('agencies');
  const [agencyQuery, setAgencyQuery] = useState('');
  const [agencyNetwork, setAgencyNetwork] = useState('all');
  const [subscriptionNetwork, setSubscriptionNetwork] = useState('all');
  const [subscriptionProfile, setSubscriptionProfile] = useState('all');

  const agencies = useMemo(
    () =>
      filterAgencies({
        network: agencyNetwork === 'all' ? undefined : agencyNetwork,
        query: agencyQuery,
      }),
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
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <View style={styles.header}>
        <Text style={styles.title}>Agences, tarifs & abonnements</Text>
        <View style={styles.offlineRow}>
          <Ionicons name="cloud-offline-outline" size={18} color={colors.success} />
          <Text style={styles.offlineText}>
            Disponible hors-ligne · infos officielles Casatramway, Casabusway et Casabus
          </Text>
        </View>
      </View>

      <View style={styles.segmentBar} accessibilityRole="tablist">
        {SEGMENTS.map((item) => {
          const isActive = segment === item.id;

          return (
            <Pressable
              key={item.id}
              accessibilityRole="tab"
              accessibilityLabel={item.label}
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
                numberOfLines={1}
                style={[styles.segmentLabel, isActive && styles.segmentLabelActive]}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {segment === 'agencies' ? (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          automaticallyAdjustKeyboardInsets
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.searchBar}>
            <Ionicons name="search" size={20} color={colors.textSecondary} />
            <TextInput
              accessibilityLabel="Rechercher une agence par quartier ou adresse"
              style={styles.searchInput}
              value={agencyQuery}
              onChangeText={setAgencyQuery}
              placeholder="Quartier, agence, adresse (ex. Maârif, Anoual…)"
              placeholderTextColor={colors.textSecondary}
              autoCorrect={false}
              returnKeyType="search"
            />
            {agencyQuery ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Effacer la recherche d'agence"
                hitSlop={8}
                onPress={() => setAgencyQuery('')}
              >
                <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
              </Pressable>
            ) : null}
          </View>

          <View style={styles.chipsRow}>
            {AGENCY_FILTERS.map((filter) => {
              const isActive = agencyNetwork === filter.id;

              return (
                <Pressable
                  key={filter.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isActive }}
                  onPress={() => setAgencyNetwork(filter.id)}
                  style={[styles.chip, isActive && styles.chipActive]}
                >
                  <Text style={[styles.chipLabel, isActive && styles.chipLabelActive]}>
                    {filter.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.resultCount}>
            {agencies.length} agence{agencies.length > 1 ? 's' : ''} / point
            {agencies.length > 1 ? 's' : ''} de vente
          </Text>

          {agencies.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="business-outline" size={44} color={colors.textSecondary} />
              <Text style={styles.emptyTitle}>Aucune agence trouvée</Text>
              <Text style={styles.emptyText}>
                Essayez un autre quartier ou réinitialisez le filtre réseau.
              </Text>
            </View>
          ) : (
            agencies.map((agency) => <AgencyCard key={agency.id} agency={agency} />)
          )}

          <View style={styles.contactsCard}>
            <SectionTitle icon="headset-outline" title="Service client" />
            {CONTACTS.map((contact) => (
              <View key={contact.id} style={styles.contactBlock}>
                <Text style={styles.contactName}>{contact.name}</Text>
                <Text style={styles.bodyText}>Téléphone : {contact.phone}</Text>
                <Text style={styles.bodyText}>Horaires : {contact.hours}</Text>
                {contact.email ? (
                  <Text style={styles.bodyText}>Email : {contact.email}</Text>
                ) : null}
              </View>
            ))}
          </View>
        </ScrollView>
      ) : null}

      {segment === 'pricing' ? (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <SectionTitle
            icon="train-outline"
            title="Tramway & Busway"
            subtitle="Tarifs communs Casatramway / Casabusway"
          />
          {tramwayPricing.map((item) => (
            <PricingCard key={item.id} item={item} />
          ))}

          <SectionTitle
            icon="bus-outline"
            title="Casabus"
            subtitle="Tarifs par ligne publiés par Casabus (Alsa Al Baida)"
          />
          {busPricing.map((item) => (
            <PricingCard key={item.id} item={item} />
          ))}

          <SectionTitle
            icon="car-outline"
            title="Petit Taxi"
            subtitle="Repères indicatifs — le compteur est obligatoire"
          />
          {taxiPricing.map((item) => (
            <PricingCard key={item.id} item={item} />
          ))}

          <View style={styles.notesCard}>
            {PRICING_AND_SUBSCRIPTIONS_NOTES.map((note) => (
              <Text key={note} style={styles.note}>
                • {note}
              </Text>
            ))}
          </View>
        </ScrollView>
      ) : null}

      {segment === 'subscriptions' ? (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.filterLabel}>Réseau</Text>
          <View style={styles.chipsRow}>
            {SUBSCRIPTION_NETWORKS.map((filter) => {
              const isActive = subscriptionNetwork === filter.id;

              return (
                <Pressable
                  key={filter.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isActive }}
                  onPress={() => setSubscriptionNetwork(filter.id)}
                  style={[styles.chip, isActive && styles.chipActive]}
                >
                  <Text style={[styles.chipLabel, isActive && styles.chipLabelActive]}>
                    {filter.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.filterLabel}>Profil</Text>
          <View style={styles.chipsRow}>
            {SUBSCRIPTION_PROFILES.map((filter) => {
              const isActive = subscriptionProfile === filter.id;

              return (
                <Pressable
                  key={filter.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isActive }}
                  onPress={() => setSubscriptionProfile(filter.id)}
                  style={[styles.chip, isActive && styles.chipActive]}
                >
                  <Text style={[styles.chipLabel, isActive && styles.chipLabelActive]}>
                    {filter.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.resultCount}>
            {subscriptions.length} formule{subscriptions.length > 1 ? 's' : ''}
          </Text>

          {subscriptions.map((item) => (
            <SubscriptionCard key={item.id} item={item} />
          ))}

          <View style={styles.notesCard}>
            {PRICING_AND_SUBSCRIPTIONS_NOTES.map((note) => (
              <Text key={note} style={styles.note}>
                • {note}
              </Text>
            ))}
          </View>
        </ScrollView>
      ) : null}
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
  offlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  offlineText: {
    ...typography.caption,
    color: colors.textSecondary,
    flexShrink: 1,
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
    paddingHorizontal: spacing.xs,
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
  scroll: {
    flex: 1,
  },
  content: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xxl,
    gap: spacing.sm,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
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
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.xs,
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
  filterLabel: {
    ...typography.label,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    marginTop: spacing.sm,
  },
  resultCount: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  cardTopRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  cardTitle: {
    ...typography.h3,
    color: colors.text,
    flexShrink: 1,
  },
  district: {
    ...typography.label,
    color: colors.primary,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  networkBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  networkBadgeText: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.onPrimary,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  infoText: {
    ...typography.body,
    color: colors.text,
    flex: 1,
  },
  servicesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  serviceChip: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  serviceChipText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  price: {
    ...typography.h3,
    color: colors.primary,
    fontWeight: '800',
  },
  bodyText: {
    ...typography.body,
    color: colors.text,
  },
  note: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  source: {
    ...typography.caption,
    color: colors.textMuted,
    fontStyle: 'italic',
  },
  indicativeBadge: {
    backgroundColor: colors.warningLight,
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  indicativeBadgeText: {
    ...typography.caption,
    color: colors.warningDark,
    fontWeight: '700',
  },
  block: {
    gap: spacing.xs,
  },
  blockTitle: {
    ...typography.label,
    color: colors.textSecondary,
    textTransform: 'uppercase',
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs,
  },
  checkText: {
    ...typography.body,
    color: colors.text,
    flex: 1,
  },
  stepText: {
    ...typography.body,
    color: colors.text,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  sectionIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
  },
  sectionHeaderText: {
    flex: 1,
    minWidth: 0,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.text,
  },
  sectionSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  contactsCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  contactBlock: {
    gap: 2,
    paddingTop: spacing.xs,
  },
  contactName: {
    ...typography.bodyMedium,
    color: colors.text,
  },
  notesCard: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  emptyState: {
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
});
