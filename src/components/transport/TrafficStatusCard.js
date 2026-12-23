import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getRushHour } from '../../utils/rushHourEngine';
import { colors, radius, spacing, typography } from '../../theme';

const WEATHER_ADVICE = {
  R1: 'Forte pluie : privilégiez un transport couvert.',
  R2: 'Pluie : limitez les déplacements à pied.',
  R3: 'Forte chaleur : privilégiez un transport abrité.',
  R4: 'Vent fort : choisissez un transport couvert.',
  R5: 'Météo favorable pour les courts trajets à pied.',
  R7: 'Temps frais : privilégiez un transport en commun.',
  R8: 'Conseil météo basé sur les données disponibles hors-ligne.',
};

/**
 * Carte d'état du trafic à Casablanca (TP4 : useState + useEffect avec clearInterval).
 */
export default function TrafficStatusCard({ recommendation }) {
  const [traffic, setTraffic] = useState(() => getRushHour());

  // Actualise l'état du trafic toutes les 30 secondes (TP4 : nettoyage du timer)
  useEffect(() => {
    const timer = setInterval(() => setTraffic(getRushHour()), 30000);
    return () => clearInterval(timer);
  }, []);

  const badgeStyle = traffic.isRushHour ? styles.badgeRush : styles.badgeFluid;
  const badgeTextStyle = traffic.isRushHour ? styles.textRush : styles.textFluid;
  const weatherAdvice = WEATHER_ADVICE[recommendation?.rule];

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Ionicons
          name="speedometer-outline"
          size={24}
          color={traffic.isRushHour ? colors.warningDark : colors.success}
        />
        <View style={styles.heading}>
          <Text style={styles.title}>Trafic Casablanca</Text>
          <Text style={styles.subtitle}>Estimation horaire</Text>
        </View>
        <View style={[styles.badge, badgeStyle]}>
          <Text style={[styles.badgeText, badgeTextStyle]}>{traffic.label}</Text>
        </View>
      </View>

      <Text style={styles.advice}>{traffic.advice}</Text>
      {weatherAdvice ? <Text style={styles.weatherText}>{weatherAdvice}</Text> : null}
    </View>
  );
}

// Tous les styles regroupés en bas du fichier
const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  heading: { flex: 1 },
  title: { ...typography.h3, color: colors.text, fontSize: 16 },
  subtitle: { ...typography.caption, color: colors.textSecondary },
  badge: { paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: radius.full },
  badgeRush: { backgroundColor: colors.warningLight },
  badgeFluid: { backgroundColor: colors.successLight },
  badgeText: { ...typography.label, fontSize: 12 },
  textRush: { color: colors.warningDark },
  textFluid: { color: colors.success },
  advice: { ...typography.body, color: colors.textSecondary },
  weatherText: { ...typography.caption, color: colors.primary },
});
