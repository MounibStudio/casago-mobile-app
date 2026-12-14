
import apiClient from './apiClient.js';

// Configuration Open-Meteo pour Casablanca
const WEATHER_URL =
  'https://api.open-meteo.com/v1/forecast';

const CASABLANCA = {
  latitude: 33.5731,
  longitude: -7.5898,
  timezone: 'Africa/Casablanca',
};

/**
 * Transforme les donnees Open-Meteo
 * dans le format utilise par CasaGo.
 */
export function normalizeWeatherData(data) {
  const current = data?.current;

  if (!current) {
    throw new Error(
      'Les donnees meteorologiques sont indisponibles.'
    );
  }

  const {
    temperature_2m,
    apparent_temperature,
    precipitation,
    weather_code,
    wind_speed_10m,
    time,
    interval,
  } = current;

  // Validation des donnees recues
  if (
    !Number.isFinite(temperature_2m) ||
    !Number.isFinite(apparent_temperature) ||
    !Number.isFinite(precipitation) ||
    !Number.isFinite(wind_speed_10m) ||
    !Number.isInteger(weather_code) ||
    !Number.isFinite(interval) ||
    interval <= 0 ||
    precipitation < 0 ||
    wind_speed_10m < 0 ||
    typeof time !== 'string' ||
    time.trim() === ''
  ) {
    throw new Error(
      'Les donnees meteorologiques recues sont invalides.'
    );
  }

  // Conversion des precipitations en mm/h
  const precipitationPerHour =
    precipitation * (3600 / interval);

  if (!Number.isFinite(precipitationPerHour)) {
    throw new Error(
      'La valeur des precipitations est invalide.'
    );
  }

  return {
    temperature: temperature_2m,
    apparentTemperature: apparent_temperature,
    precipitation: precipitationPerHour,
    weatherCode: weather_code,
    windSpeed: wind_speed_10m,
    time,
  };
}

/**
 * Recupere la meteo actuelle de Casablanca.
 */
export async function fetchWeather() {
  const response = await apiClient.get(
    WEATHER_URL,
    {
      params: {
        latitude: CASABLANCA.latitude,
        longitude: CASABLANCA.longitude,
        timezone: CASABLANCA.timezone,

        current: [
          'temperature_2m',
          'apparent_temperature',
          'precipitation',
          'weather_code',
          'wind_speed_10m',
        ].join(','),

        temperature_unit: 'celsius',
        wind_speed_unit: 'kmh',
        precipitation_unit: 'mm',
      },
    }
  );

  return normalizeWeatherData(response.data);
}
