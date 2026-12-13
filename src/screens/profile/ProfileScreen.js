import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, radius, spacing, typography } from '../../theme';

export default function ProfileScreen({ onDemoLogout }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Profil & Préférences</Text>
      <Text style={styles.subtitle}>Écran 8 : Compte utilisateur & Cache (squelette)</Text>

      {onDemoLogout && (
        <TouchableOpacity style={styles.logoutBtn} onPress={onDemoLogout}>
          <Text style={styles.logoutText}>Retour Connexion (Démo)</Text>
        </TouchableOpacity>
      )}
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
    ...typography.h2,
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
    textAlign: 'center',
  },
  logoutBtn: {
    backgroundColor: colors.error,
    paddingVertical: spacing.sm + 4,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
  },
  logoutText: {
    ...typography.button,
    color: colors.surface,
  },
});
