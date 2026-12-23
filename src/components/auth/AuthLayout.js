import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, typography } from '../../theme';

/**
 * Mise en page commune pour Connexion et Inscription (TP2 : ScrollView + View + props).
 */
export default function AuthLayout({ title, subtitle, children, footer, errorBanner, onBack }) {
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      {/* En-tête bleu nuit avec titre et bouton retour optionnel */}
      <View style={styles.header}>
        {onBack ? (
          <Pressable style={styles.backButton} onPress={onBack}>
            <Ionicons name="arrow-back" size={20} color={colors.onDark} />
          </Pressable>
        ) : null}

        <Text style={styles.brand}>CasaGo</Text>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>

      {/* Carte blanche contenant le formulaire */}
      <View style={styles.card}>
        {errorBanner ? (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle-outline" size={18} color={colors.error} />
            <Text style={styles.errorText}>{errorBanner}</Text>
          </View>
        ) : null}

        {children}

        {footer ? <View style={styles.footer}>{footer}</View> : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.deep },
  content: { flexGrow: 1, justifyContent: 'space-between', paddingTop: 48 },
  header: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  brand: { ...typography.caption, color: colors.accent, fontWeight: '700', marginBottom: spacing.xs },
  title: { ...typography.h1, color: colors.onDark, marginBottom: spacing.xs },
  subtitle: { ...typography.body, color: colors.onDeepMuted },
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.lg,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.errorLight,
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.md,
  },
  errorText: { ...typography.caption, color: colors.error, flex: 1 },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.lg,
  },
});
