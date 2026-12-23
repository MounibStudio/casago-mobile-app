import React, { useMemo } from 'react';

import {
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import Svg, {
  Circle,
  Polyline,
  Text as SvgText,
} from 'react-native-svg';

import {
  buildRouteMapModel,
  MAP_VIEW,
} from '../../utils/routeMapGeometry';

import {
  colors,
  radius,
  spacing,
  typography,
} from '../../theme';

const MODE_LABELS = {
  walking: 'Marche à pied',
  tramway: 'Tramway',
  busway: 'Busway',
  bus: 'Bus',
  taxi: 'Petit Taxi',
  'petit-taxi': 'Petit Taxi',
  'driving-car': 'Petit Taxi',
};

function Endpoint({
  point,
  color,
  label,
}) {
  return (
    <>
      <Circle
        cx={point.x}
        cy={point.y}
        r={13}
        fill={color}
        stroke={colors.surface}
        strokeWidth={3}
      />

      <SvgText
        x={point.x}
        y={point.y + 4}
        fill={colors.surface}
        fontSize={11}
        fontWeight="bold"
        textAnchor="middle"
      >
        {label}
      </SvgText>
    </>
  );
}

/**
 * Tracé GeoJSON compatible iOS, Android et Web.
 *
 * Ne nécessite aucun téléchargement
 * d'un fond cartographique externe.
 */
export default function RouteMapCard({
  geometry,
  from,
  to,
  stations,
  mode = 'walking',
  isOffline = false,
}) {
  const model = useMemo(
    () =>
      buildRouteMapModel({
        geometry,
        from,
        to,
        stations,
      }),

    [geometry, from, to, stations]
  );

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.heading}>
          <Text style={styles.title}>
            Tracé du trajet
          </Text>

          <Text style={styles.subtitle}>
            {isOffline && model
              ? 'Disponible hors-ligne'
              : 'Visualisation géographique'}
          </Text>
        </View>

        <View style={styles.modeBadge}>
          <Text style={styles.modeText}>
            {MODE_LABELS[mode] || 'Itinéraire'}
          </Text>
        </View>
      </View>

      {model ? (
        <>
          <View
            style={styles.canvas}
            accessible
            accessibilityLabel={
              `Tracé du trajet de ${
                from?.label || 'départ'
              } à ${
                to?.label || 'destination'
              }`
            }
          >
            <Svg
              width="100%"
              height={MAP_VIEW.height}
              viewBox={
                `0 0 ${MAP_VIEW.width} ${MAP_VIEW.height}`
              }
            >
              <SvgText
                x={20}
                y={17}
                fontSize={11}
                fontWeight="bold"
                fill={colors.textMuted}
                textAnchor="middle"
              >
                N
              </SvgText>

              <Polyline
                points="15,27 20,21 25,27 20,21 20,40"
                fill="none"
                stroke={colors.textMuted}
                strokeWidth={1.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {model.lines.map((line, index) => {
                const points = line
                  .map(
                    ({ x, y }) =>
                      `${x.toFixed(2)},${y.toFixed(2)}`
                  )
                  .join(' ');

                return (
                  <React.Fragment key={index}>
                    <Polyline
                      points={points}
                      fill="none"
                      stroke={colors.surface}
                      strokeWidth={11}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    <Polyline
                      points={points}
                      fill="none"
                      stroke={colors.primary}
                      strokeWidth={5.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </React.Fragment>
                );
              })}

              {model.stations.map(
                (station, index) => (
                  <Circle
                    key={`station-${index}`}
                    cx={station.x}
                    cy={station.y}
                    r={5}
                    fill={colors.surface}
                    stroke={colors.primary}
                    strokeWidth={2.5}
                  />
                )
              )}

              <Endpoint
                point={model.start}
                color={colors.success}
                label="D"
              />

              <Endpoint
                point={model.end}
                color={colors.error}
                label="A"
              />
            </Svg>
          </View>

          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View
                style={[
                  styles.dot,
                  {
                    backgroundColor:
                      colors.success,
                  },
                ]}
              />

              <View style={styles.legendText}>
                <Text style={styles.legendLabel}>
                  Départ
                </Text>

                <Text
                  style={styles.place}
                  numberOfLines={2}
                >
                  {from?.label || 'Point de départ'}
                </Text>
              </View>
            </View>

            <View style={styles.legendItem}>
              <View
                style={[
                  styles.dot,
                  {
                    backgroundColor:
                      colors.error,
                  },
                ]}
              />

              <View style={styles.legendText}>
                <Text style={styles.legendLabel}>
                  Arrivée
                </Text>

                <Text
                  style={styles.place}
                  numberOfLines={2}
                >
                  {to?.label || 'Destination'}
                </Text>
              </View>
            </View>
          </View>

          {model.stations.length > 0 ? (
            <View style={styles.stationRow}>
              <Ionicons
                name="train-outline"
                size={18}
                color={colors.primary}
              />

              <Text style={styles.stationText}>
                {model.stations
                  .map((station) => station.label)
                  .join(' · ')}
              </Text>
            </View>
          ) : null}

          <Text style={styles.note}>
            Tracé géographique sans fond de carte.
          </Text>
        </>
      ) : (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <Ionicons
              name="map-outline"
              size={28}
              color={colors.textSecondary}
            />
          </View>

          <Text style={styles.emptyTitle}>
            Tracé indisponible
          </Text>

          <Text style={styles.emptyText}>
            {isOffline
              ? 'Aucun tracé enregistré pour ce trajet. Les autres informations restent accessibles.'
              : 'La géométrie de ce trajet est indisponible. Vous pouvez consulter les étapes ci-dessous.'}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.md,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },

  heading: {
    flex: 1,
    minWidth: 130,
  },

  title: {
    ...typography.h3,
    color: colors.text,
  },

  subtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },

  modeBadge: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.full,
    paddingHorizontal: spacing.ms,
    paddingVertical: spacing.xs + 2,
  },

  modeText: {
    ...typography.label,
    color: colors.primary,
  },

  canvas: {
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.divider,
  },

  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },

  legendItem: {
    flex: 1,
    minWidth: 110,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },

  dot: {
    width: 10,
    height: 10,
    borderRadius: radius.full,
    marginTop: spacing.xxs + 3,
  },

  legendText: {
    flex: 1,
  },

  legendLabel: {
    ...typography.label,
    color: colors.text,
  },

  place: {
    ...typography.caption,
    color: colors.textSecondary,
  },

  stationRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
  },

  stationText: {
    ...typography.caption,
    color: colors.textSecondary,
    flex: 1,
  },

  note: {
    ...typography.caption,
    color: colors.textMuted,
  },

  empty: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    gap: spacing.sm,
  },

  emptyIcon: {
    width: 54,
    height: 54,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },

  emptyTitle: {
    ...typography.bodyMedium,
    color: colors.text,
  },

  emptyText: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});