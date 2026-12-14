
import React from 'react';

import {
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

import {
  colors,
  radius,
  spacing,
  typography,
} from '../../theme';

/**
 * Structure commune des ecrans d'authentification.
 * Design System : Atlantic Blue.
 */
export default function AuthLayout({
  title,
  subtitle,
  children,
  footer,
  errorBanner,
  onBack,
}) {
  return (
    <View style={styles.container}>

      {/* Identite visuelle CasaGo */}
      <SafeAreaView
        edges={['top', 'left', 'right']}
        style={styles.brandArea}
      >
        <View style={styles.brandContent}>

          <View style={styles.brandRow}>
            <View style={styles.logoBadge}>
              <Ionicons
                name="navigate"
                size={27}
                color={colors.onPrimary}
              />
            </View>

            <Text style={styles.brandName}>
              CasaGo.
            </Text>
          </View>

          <Text style={styles.tagline}>
            Votre ville, à votre rythme.
          </Text>

          <Text style={styles.brandDescription}>
            La mobilité intelligente à Casablanca.
          </Text>

        </View>
      </SafeAreaView>

      <SafeAreaView
        edges={['bottom', 'left', 'right']}
        style={styles.contentArea}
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

              {onBack ? (
                <Pressable
                  onPress={onBack}
                  accessibilityRole="button"
                  accessibilityLabel="Retour à la connexion"
                  style={styles.backButton}
                >
                  <Ionicons
                    name="arrow-back"
                    size={20}
                    color={colors.primary}
                  />

                  <Text style={styles.backText}>
                    Retour
                  </Text>
                </Pressable>
              ) : null}

              <View style={styles.header}>
                <Text
                  accessibilityRole="header"
                  style={styles.title}
                >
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

              <View style={styles.bottomBrand}>
                <Text style={styles.bottomText}>
                  CasaGo — Mobilité urbaine
                </Text>
              </View>

            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  flex: {
    flex: 1,
  },

  brandArea: {
    backgroundColor: colors.primary,
  },

  brandContent: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
  },

  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
    marginBottom: spacing.md,
  },

  logoBadge: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  brandName: {
    ...typography.display,
    color: colors.onPrimary,
  },

  tagline: {
    ...typography.h2,
    color: colors.onPrimary,
  },

  brandDescription: {
    ...typography.caption,
    color: colors.primaryLight,
    marginTop: spacing.xs,
  },

  contentArea: {
    flex: 1,
    backgroundColor: colors.background,
  },

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },

  inner: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    flexGrow: 1,
  },

  header: {
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },

  title: {
    ...typography.display,
    color: colors.text,
  },

  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
  },

  form: {
    width: '100%',
  },

  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    minHeight: 44,
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },

  backText: {
    ...typography.bodyMedium,
    color: colors.primary,
  },

  errorBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: colors.errorLight,
    borderRadius: radius.md,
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

  bottomBrand: {
    marginTop: 'auto',
    paddingTop: spacing.xl,
    alignItems: 'center',
  },

  bottomText: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
