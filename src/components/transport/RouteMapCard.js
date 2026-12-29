import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Polyline, Text as SvgText } from 'react-native-svg';

import { buildRouteMapModel, MAP_VIEW } from '../../utils/routeMapGeometry';
import { colors, radius, spacing, typography } from '../../theme';

const MODE_LABELS = {
  walking: 'Marche à pied',
  tramway: 'Tramway',
  busway: 'Busway',
  bus: 'Bus',
  taxi: 'Petit Taxi',
};

/**
 * Carte du trajet, dessinée avec react-native-svg (hors TP).
 *
 * `buildRouteMapModel` transforme les coordonnées GPS en points (x, y).
 * Il reste à dessiner : Polyline pour le tracé, Circle pour les stations, le départ et l'arrivée.
 */
export default function RouteMapCard({ geometry, from, to, stations, mode = 'walking', isOffline }) {
  // Calcul refait seulement si le trajet change (TP4 : useMemo)
  const model = useMemo(
    () => buildRouteMapModel({ geometry, from, to, stations }),
    [geometry, from, to, stations]
  );

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.heading}>
          <Text style={styles.title}>Tracé du trajet</Text>
          <Text style={styles.subtitle}>{isOffline && model ? 'Disponible hors-ligne' : 'Visualisation du tracé'}</Text>
        </View>
        <Text style={styles.modeBadge}>{MODE_LABELS[mode] || 'Itinéraire'}</Text>
      </View>

      {model ? (
        <>
          <View style={styles.canvas}>
            <Svg width="100%" height={MAP_VIEW.height} viewBox={`0 0 ${MAP_VIEW.width} ${MAP_VIEW.height}`}>
              {model.lines.map((line, index) => {
                const points = line.map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
                return (
                  <Polyline
                    key={index}
                    points={points}
                    fill="none"
                    stroke={colors.primary}
                    strokeWidth={5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                );
              })}

              {model.stations.map((station, index) => (
                <Circle
                  key={index}
                  cx={station.x}
                  cy={station.y}
                  r={4.5}
                  fill={colors.surface}
                  stroke={colors.primary}
                  strokeWidth={2}
                />
              ))}

              {/* Marqueurs Départ (D) et Arrivée (A) */}
              <Circle cx={model.start.x} cy={model.start.y} r={12} fill={colors.success} />
              <SvgText x={model.start.x} y={model.start.y + 4} fill={colors.surface} fontSize={11} fontWeight="bold" textAnchor="middle">
                D
              </SvgText>

              <Circle cx={model.end.x} cy={model.end.y} r={12} fill={colors.error} />
              <SvgText x={model.end.x} y={model.end.y + 4} fill={colors.surface} fontSize={11} fontWeight="bold" textAnchor="middle">
                A
              </SvgText>
            </Svg>
          </View>

          <Text style={styles.legend}>Départ : {from?.label || 'Départ'}  →  Arrivée : {to?.label || 'Arrivée'}</Text>
          {model.stations.length > 0 ? (
            <Text style={styles.stations}>Arrêts : {model.stations.map((s) => s.label).join(' · ')}</Text>
          ) : null}
        </>
      ) : (
        <Text style={styles.empty}>Tracé géographique indisponible pour ce trajet.</Text>
      )}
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
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  heading: { flex: 1 },
  title: { ...typography.h3, color: colors.text },
  subtitle: { ...typography.caption, color: colors.textSecondary },
  modeBadge: {
    ...typography.caption,
    color: colors.primary,
    backgroundColor: colors.primaryLight,
    fontWeight: '700',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  canvas: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.divider,
    overflow: 'hidden',
  },
  legend: { ...typography.caption, color: colors.text, fontWeight: '600' },
  stations: { ...typography.caption, color: colors.textSecondary },
  empty: { ...typography.caption, color: colors.textSecondary, textAlign: 'center', padding: spacing.md },
});
