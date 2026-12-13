import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, radius, spacing, typography } from '../../theme';

export default function LoginScreen({ navigation, onDemoLogin }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>CasaGo</Text>
      <Text style={styles.subtitle}>Écran 1 : Connexion (squelette)</Text>

      {onDemoLogin && (
        <TouchableOpacity style={styles.primaryBtn} onPress={onDemoLogin}>
          <Text style={styles.primaryBtnText}>Aperçu Accueil (Démo)</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity
        style={styles.linkBtn}
        onPress={() => navigation.navigate('Register')}
      >
        <Text style={styles.linkText}>Pas encore de compte ? Créer un compte</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  title: {
    ...typography.h1,
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
  },
  primaryBtn: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.md,
    marginBottom: spacing.md,
  },
  primaryBtnText: {
    ...typography.button,
    color: colors.surface,
  },
  linkBtn: {
    padding: spacing.sm,
  },
  linkText: {
    ...typography.body,
    color: colors.primary,
    fontWeight: '600',
  },
});
