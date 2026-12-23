import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, typography } from '../../theme';
import { formatTemperature, formatWindSpeed } from '../../utils/formatters';

function getWeatherInfo(code) {
  if (code === 0) return { label: 'Ciel dégagé', icon: 'sunny-outline' };
  if (code <= 2) return { label: 'Partiellement nuageux', icon: 'partly-sunny-outline' };
  if (code === 3) return { label: 'Ciel couvert', icon: 'cloudy-outline' };
  if (code <= 48) return { label: 'Brouillard', icon: 'cloud-outline' };
  if (code <= 67 || (code >= 80 && code <= 82)) return { label: 'Pluie', icon: 'rainy-outline' };
  if (code >= 95) return { label: 'Orage', icon: 'thunderstorm-outline' };
  return { label: 'Météo variable', icon: 'cloud-outline' };
}

function formatWeatherTime(time) {
  if (typeof time !== 'string' || !time.includes('T')) return null;
  const [datePart, hourPart] = time.split('T');
  const [year, month, day] = datePart.split('-');
  if (!year || !month || !day || !hourPart) return null;
  return `${day}/${month}/${year} à ${hourPart.slice(0, 5)}`;
}

/**
 * Carte météo actuelle + conseil mobilité (TP2 : View/Text + props ; TP4 : memo).
 */
function WeatherRecommendationCard({ weather, recommendation, isOfflineFallback = false }) {
  const info = getWeatherInfo(weather?.weatherCode);
  const weatherTime = formatWeatherTime(weather?.time);
  const precipitation = Number.isFinite(weather?.precipitation) ? `${weather.precipitation} mm/h` : '--';

  const rule = recommendation?.rule;
  const isAlert = ['R1', 'R2', 'R3', 'R4'].includes(rule);
  const adviceBoxStyle = isAlert ? styles.adviceAlert : styles.adviceOk;
  const adviceTextStyle = isAlert ? styles.adviceAlertText : styles.adviceOkText;

  return (
    <View style={styles.container}>
      {/* Carte météo principale */}
      <View style={styles.weatherCard}>
        <View style={styles.rowBetween}>
          <Text style={styles.location}>Casablanca</Text>
          <Text style={styles.status}>
            {!weather ? 'Indisponible' : isOfflineFallback ? 'Enregistrée' : 'Actuelle'}
          </Text>
        </View>

        <View style={styles.rowBetween}>
          <View>
            <Text style={styles.temperature}>{formatTemperature(weather?.temperature)}</Text>
            <Text style={styles.condition}>{weather ? info.label : 'Météo indisponible'}</Text>
          </View>
          <Ionicons name={info.icon} size={52} color={colors.saffron} />
        </View>

        <View style={styles.metricsRow}>
          <View style={styles.metric}>
            <Text style={styles.metricLabel}>Ressenti</Text>
            <Text style={styles.metricValue}>{formatTemperature(weather?.apparentTemperature)}</Text>
          </View>
          <View style={styles.metric}>
            <Text style={styles.metricLabel}>Pluie</Text>
            <Text style={styles.metricValue}>{precipitation}</Text>
          </View>
          <View style={styles.metric}>
            <Text style={styles.metricLabel}>Vent</Text>
            <Text style={styles.metricValue}>{formatWindSpeed(weather?.windSpeed)}</Text>
          </View>
        </View>

        {weatherTime ? <Text style={styles.updatedAt}>Données du {weatherTime}</Text> : null}
      </View>

      {/* Carte du conseil mobilité R1–R8 */}
      {recommendation ? (
        <View style={[styles.adviceCard, adviceBoxStyle]}>
          <Text style={[styles.adviceLabel, adviceTextStyle]}>Conseil mobilité</Text>
          <Text style={[styles.adviceMode, adviceTextStyle]}>{recommendation.mode}</Text>
          <Text style={styles.adviceMessage}>{recommendation.message}</Text>
        </View>
      ) : null}
    </View>
  );
}

export default memo(WeatherRecommendationCard);

// Tous les styles regroupés en bas du fichier
const styles = StyleSheet.create({
  container: { gap: spacing.sm },
  weatherCard: {
    backgroundColor: colors.deep,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  location: { ...typography.label, color: colors.onDeepMuted },
  status: { ...typography.caption, color: colors.onDeepSuccess, fontWeight: '700' },
  temperature: { fontSize: 38, fontWeight: '800', color: colors.onDark },
  condition: { ...typography.body, color: colors.onDeepMuted },
  metricsRow: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: spacing.xs },
  metric: { alignItems: 'center', flex: 1 },
  metricLabel: { ...typography.caption, color: colors.onDeepMuted },
  metricValue: { ...typography.bodyMedium, color: colors.onDark, fontWeight: '700' },
  updatedAt: { ...typography.caption, color: colors.onDeepMuted, textAlign: 'right' },
  adviceCard: { borderRadius: radius.lg, padding: spacing.md, gap: 4 },
  adviceOk: { backgroundColor: colors.primaryLight },
  adviceAlert: { backgroundColor: colors.warningLight },
  adviceLabel: { ...typography.caption, fontWeight: '700', textTransform: 'uppercase' },
  adviceMode: { ...typography.h3 },
  adviceOkText: { color: colors.primary },
  adviceAlertText: { color: colors.warningDark },
  adviceMessage: { ...typography.body, color: colors.text },
});
