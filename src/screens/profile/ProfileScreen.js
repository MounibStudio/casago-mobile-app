import React, { useCallback, useState } from 'react';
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
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { useAuth } from '../../context/AuthContext';
import { getItem, removeItem, setItem } from '../../services/storageService';
import { STORAGE_KEYS } from '../../utils/constants';
import { colors, radius, shadows, spacing, typography } from '../../theme';

const MOBILITY_MODES = [
  { id: 'Tramway', label: 'Tramway', icon: 'train-outline', tint: colors.transport.tramway },
  { id: 'Busway', label: 'Busway', icon: 'bus-outline', tint: colors.transport.busway },
  { id: 'Bus', label: 'Bus', icon: 'bus', tint: colors.transport.bus },
  { id: 'Multimodale', label: 'Multimodale', icon: 'git-branch-outline', tint: colors.accent },
];

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function getInitials(fullName) {
  if (!fullName) return 'CG';
  return String(fullName)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

function formatWeatherStatus(weatherCache) {
  const timestamp = weatherCache?.cachedAt || weatherCache?.updatedAt || weatherCache?.timestamp;
  if (!weatherCache || !timestamp) {
    return 'Aucun cache enregistré';
  }
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) {
    return 'Cache disponible hors-ligne';
  }
  const timeStr = date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  return `En cache (màj à ${timeStr})`;
}

/**
 * Bouton tactile avec rebond Reanimated (withSpring).
 */
function SpringPressable({ onPress, style, children, disabled = false }) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      disabled={disabled}
      onPress={onPress}
      onPressIn={() => {
        if (!disabled) scale.value = withSpring(0.96, { damping: 14, stiffness: 280 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 14, stiffness: 280 });
      }}
      style={[animatedStyle, style]}
    >
      {children}
    </AnimatedPressable>
  );
}

/**
 * Pill interactive pour choisir le mode de transport favori.
 */
function MobilityChip({ item, selected, onSelect }) {
  return (
    <SpringPressable
      onPress={() => onSelect(item.id)}
      style={[
        styles.chip,
        selected && {
          backgroundColor: colors.primary,
          borderColor: colors.primary,
          ...shadows.sm,
        },
      ]}
    >
      <View
        style={[
          styles.chipIconWrap,
          { backgroundColor: selected ? 'rgba(255,255,255,0.14)' : `${item.tint}18` },
        ]}
      >
        <Ionicons
          name={item.icon}
          size={16}
          color={selected ? colors.accent : item.tint}
        />
      </View>
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
        {item.label}
      </Text>
    </SpringPressable>
  );
}

export default function ProfileScreen() {
  const { user, logout } = useAuth();

  const [preferredMode, setPreferredMode] = useState('Multimodale');
  const [stats, setStats] = useState({
    linesCount: 0,
    routesCount: 0,
    searchesCount: 0,
    weatherCache: null,
  });
  const [feedback, setFeedback] = useState('');

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const loadProfileData = async () => {
        const [pref, favLines, favRoutes, searches, weatherCache] = await Promise.all([
          getItem(STORAGE_KEYS.PREFERENCES, { mode: 'Multimodale' }),
          getItem(STORAGE_KEYS.FAVORITE_LINES, []),
          getItem(STORAGE_KEYS.FAVORITE_ROUTES, []),
          getItem(STORAGE_KEYS.RECENT_SEARCHES, []),
          getItem(STORAGE_KEYS.WEATHER_CACHE, null),
        ]);

        if (!isActive) return;

        const savedMode = typeof pref === 'string' ? pref : pref?.mode || 'Multimodale';
        setPreferredMode(savedMode);
        setStats({
          linesCount: Array.isArray(favLines) ? favLines.length : 0,
          routesCount: Array.isArray(favRoutes) ? favRoutes.length : 0,
          searchesCount: Array.isArray(searches) ? searches.length : 0,
          weatherCache,
        });
      };

      loadProfileData();
      return () => {
        isActive = false;
      };
    }, [])
  );

  const showFeedback = (text) => {
    setFeedback(text);
    setTimeout(() => {
      setFeedback((prev) => (prev === text ? '' : prev));
    }, 2500);
  };

  const handleSelectMode = async (mode) => {
    setPreferredMode(mode);
    await setItem(STORAGE_KEYS.PREFERENCES, { mode, updatedAt: new Date().toISOString() });
    showFeedback(`Mode favori : ${mode}`);
  };

  const handleClearHistory = async () => {
    await removeItem(STORAGE_KEYS.RECENT_SEARCHES);
    setStats((prev) => ({ ...prev, searchesCount: 0 }));
    showFeedback('Historique de recherche vidé');
  };

  const confirmLogout = () => {
    const message =
      'Voulez-vous vraiment vous déconnecter ? Vos trajets et lignes favoris seront conservés.';

    if (Platform.OS === 'web') {
      if (window.confirm(message)) {
        logout();
      }
      return;
    }

    Alert.alert('Déconnexion', message, [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Se déconnecter', style: 'destructive', onPress: logout },
    ]);
  };

  const totalFavorites = stats.linesCount + stats.routesCount;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.inner}>
        {/* 1. HERO CARD IMMERSIVE */}
        <Animated.View entering={FadeInDown.duration(400).springify()}>
          <LinearGradient
            colors={[colors.darkBg, colors.darkGradientEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroCard}
          >
            <View style={styles.avatarRing}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{getInitials(user?.fullName)}</Text>
              </View>
            </View>

            <Text style={styles.heroName}>{user?.fullName || 'Voyageur CasaGo'}</Text>
            <Text style={styles.heroEmail}>{user?.email || ''}</Text>

            <View style={styles.glassBadgeWrap}>
              <BlurView intensity={28} tint="dark" style={styles.glassBadge}>
                <View style={styles.statusDot} />
                <Text style={styles.glassBadgeText}>Session locale active</Text>
              </BlurView>
            </View>

            <View style={styles.heroStatsRow}>
              <View style={styles.heroStatItem}>
                <Text style={styles.heroStatValue}>{totalFavorites}</Text>
                <Text style={styles.heroStatLabel}>Favoris hors-ligne</Text>
              </View>
              <View style={styles.heroStatDivider} />
              <View style={styles.heroStatItem}>
                <Text style={styles.heroStatValue}>{stats.linesCount}</Text>
                <Text style={styles.heroStatLabel}>Lignes</Text>
              </View>
              <View style={styles.heroStatDivider} />
              <View style={styles.heroStatItem}>
                <Text style={styles.heroStatValue}>{stats.searchesCount}</Text>
                <Text style={styles.heroStatLabel}>Recherches</Text>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        {feedback ? (
          <Animated.View entering={FadeInDown.duration(250)} style={styles.toast}>
            <Ionicons name="checkmark-circle" size={18} color={colors.accent} />
            <Text style={styles.toastText}>{feedback}</Text>
          </Animated.View>
        ) : null}

        {/* 2. PRÉFÉRENCE DE MOBILITÉ */}
        <Animated.View
          entering={FadeInDown.delay(90).duration(400).springify()}
          style={styles.section}
        >
          <Text style={styles.sectionTitle}>Préférence de mobilité</Text>
          <View style={styles.card}>
            <Text style={styles.cardDescription}>
              Mode privilégié pour vos déplacements à Casablanca
            </Text>
            <View style={styles.chipsGrid}>
              {MOBILITY_MODES.map((item) => (
                <MobilityChip
                  key={item.id}
                  item={item}
                  selected={preferredMode === item.id}
                  onSelect={handleSelectMode}
                />
              ))}
            </View>
          </View>
        </Animated.View>

        {/* 3. STOCKAGE & MODE HORS-LIGNE */}
        <Animated.View
          entering={FadeInDown.delay(180).duration(400).springify()}
          style={styles.section}
        >
          <Text style={styles.sectionTitle}>Stockage & Mode Hors-Ligne</Text>
          <View style={styles.card}>
            <View style={styles.row}>
              <View style={[styles.rowIconBox, { backgroundColor: '#E0F2FE' }]}>
                <Ionicons name="cloud-offline-outline" size={20} color="#0284C7" />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.rowTitle}>Cache météo Casablanca</Text>
                <Text style={styles.rowSubtitle}>{formatWeatherStatus(stats.weatherCache)}</Text>
              </View>
            </View>

            <View style={styles.rowDivider} />

            <View style={styles.row}>
              <View style={[styles.rowIconBox, { backgroundColor: '#FEF3C7' }]}>
                <Ionicons name="star" size={20} color="#F59E0B" />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.rowTitle}>Favoris enregistrés</Text>
                <Text style={styles.rowSubtitle}>
                  {stats.linesCount} ligne{stats.linesCount > 1 ? 's' : ''} · {stats.routesCount}{' '}
                  trajet{stats.routesCount > 1 ? 's' : ''} (conservés hors-ligne)
                </Text>
              </View>
            </View>

            <View style={styles.rowDivider} />

            <SpringPressable
              onPress={handleClearHistory}
              disabled={stats.searchesCount === 0}
              style={[
                styles.clearHistoryBtn,
                stats.searchesCount === 0 && styles.clearHistoryBtnDisabled,
              ]}
            >
              <View style={styles.clearHistoryLeft}>
                <View style={[styles.rowIconBox, { backgroundColor: '#F1F5F9' }]}>
                  <Ionicons name="trash-outline" size={20} color={colors.textSecondary} />
                </View>
                <View style={styles.rowText}>
                  <Text style={styles.rowTitle}>Vider l'historique de recherche</Text>
                  <Text style={styles.rowSubtitle}>
                    {stats.searchesCount > 0
                      ? `${stats.searchesCount} recherche(s) en mémoire`
                      : 'Historique déjà vide'}
                  </Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
            </SpringPressable>
          </View>
        </Animated.View>

        {/* 4. DÉCONNEXION */}
        <Animated.View entering={FadeInDown.delay(260).duration(400).springify()}>
          <SpringPressable onPress={confirmLogout} style={styles.logoutCard}>
            <Ionicons name="log-out-outline" size={20} color={colors.error} />
            <Text style={styles.logoutText}>Se déconnecter</Text>
          </SpringPressable>
        </Animated.View>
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
  heroCard: {
    borderRadius: radius.lg,
    padding: spacing.lg,
    alignItems: 'center',
    ...shadows.lg,
  },
  avatarRing: {
    padding: 4,
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: colors.accent,
    backgroundColor: 'rgba(0, 184, 132, 0.15)',
    marginBottom: spacing.md,
    ...shadows.accentGlow,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: radius.full,
    backgroundColor: colors.indigo,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    ...typography.h1,
    color: colors.surface,
  },
  heroName: {
    ...typography.h2,
    color: colors.surface,
    textAlign: 'center',
  },
  heroEmail: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 2,
  },
  glassBadgeWrap: {
    borderRadius: radius.full,
    overflow: 'hidden',
    marginTop: spacing.md,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  glassBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    backgroundColor: colors.glassBg,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.accent,
  },
  glassBadgeText: {
    ...typography.label,
    color: colors.surface,
  },
  heroStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginTop: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.12)',
  },
  heroStatItem: {
    flex: 1,
    alignItems: 'center',
  },
  heroStatValue: {
    ...typography.h2,
    color: colors.surface,
  },
  heroStatLabel: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 2,
  },
  heroStatDivider: {
    width: 1,
    height: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderWidth: 1,
    borderColor: 'rgba(0, 184, 132, 0.35)',
  },
  toastText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  section: {
    gap: spacing.sm,
  },
  sectionTitle: {
    ...typography.label,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    marginLeft: spacing.xs,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    ...shadows.md,
  },
  cardDescription: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  chipsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md - 2,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
  },
  chipIconWrap: {
    width: 28,
    height: 28,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.text,
  },
  chipTextSelected: {
    color: colors.surface,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xs,
  },
  rowIconBox: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: {
    flex: 1,
  },
  rowTitle: {
    ...typography.bodyMedium,
    color: colors.text,
  },
  rowSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  rowDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.sm + 2,
  },
  clearHistoryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
  },
  clearHistoryBtnDisabled: {
    opacity: 0.5,
  },
  clearHistoryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  logoutCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: 'rgba(239, 68, 68, 0.35)',
    paddingVertical: spacing.md,
    ...shadows.sm,
  },
  logoutText: {
    ...typography.button,
    color: colors.error,
  },
});
