
import React, { useEffect, useRef } from 'react';

import {
  AccessibilityInfo,
  Animated,
  Easing,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import FadeInView from '../common/FadeInView';

import {
  colors,
  radius,
  spacing,
  typography,
} from '../../theme';

// Pastilles des lignes : la signature visuelle de CasaGo
const LINE_CHIPS = [
  { code: 'T1', background: colors.transport.T1, text: colors.onPrimary },
  { code: 'BW1', background: colors.transport.BW1, text: colors.deep },
  { code: 'L07', background: colors.transport.BUS, text: colors.deep },
];

/**
 * Structure commune des ecrans d'authentification.
 *
 * En haut : un grand titre sur fond bleu nuit.
 * En bas : le formulaire dans un panneau blanc arrondi
 * qui remonte depuis le bas de l'ecran a l'ouverture.
 *
 * Les props (title, subtitle, children, footer,
 * errorBanner, onBack) sont inchangees.
 */
export default function AuthLayout({
  title,
  subtitle,
  children,
  footer,
  errorBanner,
  onBack,
}) {
  // Version compacte de l'en-tete pour l'inscription (plus de champs)
  const compact = Boolean(onBack);

  const sheetProgress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let animation = null;
    let cancelled = false;

    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduceMotion) => {
        if (cancelled) return;

        if (reduceMotion) {
          sheetProgress.setValue(1);
          return;
        }

        animation = Animated.timing(sheetProgress, {
          toValue: 1,
          duration: 700,
          delay: 150,
          easing: Easing.bezier(0.2, 0.9, 0.2, 1),
          useNativeDriver: Platform.OS !== 'web',
        });
        animation.start();
      });

    return () => {
      cancelled = true;
      animation?.stop();
    };
  }, [sheetProgress]);

  const sheetTranslate = sheetProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [420, 0],
  });

  return (
    <View style={styles.container}>

      {/* EN-TETE : grand titre sur fond bleu nuit */}
      <SafeAreaView
        edges={['top', 'left', 'right']}
        style={styles.hero}
      >
        <View style={styles.heroContent}>
          <View style={styles.brandRow}>
            {onBack ? (
              <Pressable
                onPress={onBack}
                accessibilityRole="button"
                accessibilityLabel="Retour à la connexion"
                hitSlop={8}
                style={({ pressed }) => [
                  styles.backButton,
                  pressed && styles.backPressed,
                ]}
              >
                <Ionicons
                  name="arrow-back"
                  size={20}
                  color={colors.onPrimary}
                />
              </Pressable>
            ) : (
              <Text style={styles.brandName}>CasaGo</Text>
            )}

            <View style={styles.chips}>
              {LINE_CHIPS.map((chip, index) => (
                <FadeInView
                  key={chip.code}
                  delay={100 + index * 80}
                  offset={6}
                  duration={400}
                >
                  <View
                    style={[
                      styles.chip,
                      { backgroundColor: chip.background },
                    ]}
                  >
                    <Text
                      style={[styles.chipText, { color: chip.text }]}
                    >
                      {chip.code}
                    </Text>
                  </View>
                </FadeInView>
              ))}
            </View>
          </View>

          <FadeInView delay={60}>
            <Text
              accessibilityRole="header"
              style={[
                styles.heroTitle,
                compact && styles.heroTitleCompact,
              ]}
            >
              {compact ? 'Montez\nà bord.' : 'Bougez\ndans Casa.'}
            </Text>
          </FadeInView>

          {!compact ? (
            <FadeInView delay={160}>
              <Text style={styles.heroTagline}>
                Votre ville, à votre rythme.
              </Text>
            </FadeInView>
          ) : null}
        </View>
      </SafeAreaView>

      {/* PANNEAU : formulaire qui remonte du bas */}
      <Animated.View
        style={[
          styles.sheet,
          { transform: [{ translateY: sheetTranslate }] },
        ]}
      >
        <SafeAreaView
          edges={['bottom', 'left', 'right']}
          style={styles.flex}
        >
          <KeyboardAvoidingView
            style={styles.flex}
            behavior={
              Platform.OS === 'ios'
                ? 'padding'
                : undefined
            }
          >
            <ScrollView
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.inner}>
                <View style={styles.handle} />

                <View style={styles.header}>
                  <Text style={styles.title}>
                    {title}
                  </Text>

                  {subtitle ? (
                    <Text style={styles.subtitle}>
                      {subtitle}
                    </Text>
                  ) : null}
                </View>

                {errorBanner ? (
                  <View style={styles.errorBox}>
                    <Ionicons
                      name="alert-circle-outline"
                      size={21}
                      color={colors.error}
                    />

                    <Text
                      accessibilityLiveRegion="polite"
                      style={styles.errorText}
                    >
                      {errorBanner}
                    </Text>
                  </View>
                ) : null}

                <View style={styles.form}>
                  {children}
                </View>

                {footer ? (
                  <View style={styles.footer}>
                    {footer}
                  </View>
                ) : null}

                <Text style={styles.bottomText}>
                  Session enregistrée uniquement sur ce téléphone.
                </Text>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.deep,
  },

  flex: {
    flex: 1,
  },

  // EN-TETE

  hero: {
    backgroundColor: colors.deep,
  },

  heroContent: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
    gap: spacing.ms,
  },

  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
    marginBottom: spacing.md,
  },

  brandName: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.5,
    color: colors.onPrimary,
  },

  backButton: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.deepRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },

  backPressed: {
    opacity: 0.7,
  },

  chips: {
    flexDirection: 'row',
    gap: spacing.xs + 2,
  },

  chip: {
    height: 26,
    paddingHorizontal: spacing.ms - 2,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },

  chipText: {
    fontSize: 12,
    fontWeight: '800',
  },

  heroTitle: {
    fontSize: 52,
    lineHeight: 52,
    fontWeight: '800',
    letterSpacing: -2.2,
    color: colors.onPrimary,
  },

  heroTitleCompact: {
    fontSize: 40,
    lineHeight: 41,
    letterSpacing: -1.6,
  },

  heroTagline: {
    ...typography.body,
    color: colors.onDeepMuted,
  },

  // PANNEAU

  sheet: {
    flex: 1,
    backgroundColor: colors.surface,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    overflow: 'hidden',
  },

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.ms,
    paddingBottom: spacing.lg,
  },

  inner: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    flexGrow: 1,
  },

  handle: {
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.border,
    alignSelf: 'center',
    marginBottom: spacing.ml,
  },

  header: {
    marginBottom: spacing.lg,
    gap: spacing.xs,
  },

  title: {
    fontSize: 26,
    lineHeight: 32,
    fontWeight: '800',
    letterSpacing: -0.8,
    color: colors.text,
  },

  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
  },

  form: {
    width: '100%',
  },

  errorBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: colors.errorLight,
    borderRadius: radius.lg,
    padding: spacing.ms,
    marginBottom: spacing.md,
  },

  errorText: {
    ...typography.caption,
    color: colors.error,
    flex: 1,
  },

  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.md,
  },

  bottomText: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 'auto',
    paddingTop: spacing.lg,
  },
});
