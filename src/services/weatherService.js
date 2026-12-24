import apiClient from './apiClient.js';
import { isCompleteWeather } from '../utils/weatherState.js';

const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';

// Paramètres placés après le « ? » de l'adresse (TP5 partie 6)
const WEATHER_PARAMS = {
  latitude: 33.5731,
  longitude: -7.5898,
  timezone: 'Africa/Casablanca',
  current: 'temperature_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m',
  temperature_unit: 'celsius',
  wind_speed_unit: 'kmh',
  precipitation_unit: 'mm',
};

/** Transforme la réponse d'Open-Meteo en un objet simple pour l'application. */
export function normalizeWeatherData(data) {
  const current = data?.current;
  if (!current) {
    throw new Error('Les donnees meteorologiques sont indisponibles.');
  }

  const weather = {
    temperature: current.temperature_2m,
    apparentTemperature: current.apparent_temperature,
    // La pluie est mesurée sur `interval` secondes (900 s) : on la convertit en mm par heure
    precipitation: current.precipitation * (3600 / current.interval),
    weatherCode: current.weather_code,
    windSpeed: current.wind_speed_10m,
    time: current.time,
  };

  // Une valeur manquante (null) ne doit pas être affichée comme « 0 mm de pluie »
  const isRainValid = Number.isFinite(current.precipitation) && current.precipitation >= 0;
  const isIntervalValid = Number.isFinite(current.interval) && current.interval > 0;
  if (!isRainValid || !isIntervalValid || !isCompleteWeather({ ...weather, precipitation: 0 })) {
    throw new Error('Les donnees meteorologiques recues sont invalides.');
  }
  if (!Number.isFinite(weather.precipitation)) {
    throw new Error('La valeur des precipitations est invalide.');
  }
  return weather;
}

/** Appelle l'API Open-Meteo pour connaître la météo actuelle de Casablanca. */
export async function fetchWeather() {
  const response = await apiClient.get(WEATHER_URL, { params: WEATHER_PARAMS });
  return normalizeWeatherData(response.data);
}
