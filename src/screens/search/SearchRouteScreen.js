import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, radius, spacing, typography } from '../../theme';

export default function SearchRouteScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Rechercher un itinéraire</Text>
      <Text style={styles.subtitle}>Écran 4 : Recherche & Historique (squelette)</Text>

      <TouchableOpacity
        style={styles.btn}
        onPress={() =>
          navigation.navigate('RouteDetails', { title: 'Twin Center → Facultés' })
        }
      >
        <Text style={styles.btnText}>Ouvrir Détails d'un trajet</Text>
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
    ...typography.h2,
    color: colors.primary,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
    textAlign: 'center',
  },
  btn: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.sm + 4,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
  },
  btnText: {
    ...typography.button,
    color: colors.surface,
  },
});
