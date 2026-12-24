import { CACHE_DURATIONS } from './constants.js';

// Codes météo WMO envoyés par Open-Meteo (vus dans le TP5)
const HEAVY_RAIN_CODES = [61, 63, 65, 80, 81, 82, 95, 96, 99];
const LIGHT_RAIN_CODES = [51, 53, 55];
const FOG_CODES = [45, 48];

/** Conseil le plus simple : jusqu'à 1,5 km on marche, au-delà on prend un transport. */
function getModeByDistance(distanceKm) {
  return distanceKm <= 1.5 ? 'Marche à pied' : 'Tramway / Busway / Bus';
}

/** Vérifie que les quatre valeurs météo utilisées par les règles sont exploitables. */
export function isValidWeather(weather) {
  return (
    Number.isFinite(weather?.temperature) &&
    Number.isFinite(weather.precipitation) &&
    weather.precipitation >= 0 &&
    Number.isFinite(weather.windSpeed) &&
    weather.windSpeed >= 0 &&
    Number.isInteger(weather.weatherCode)
  );
}

/** R8 : sans Internet, on utilise la météo enregistrée depuis moins de 6 h, sinon la distance. */
function getOfflineRecommendation(distanceKm, cachedWeather, cachedAt) {
  const age = Date.now() - new Date(cachedAt).getTime();
  const isRecent = Boolean(cachedAt) && age >= 0 && age < CACHE_DURATIONS.WEATHER;

  if (!cachedWeather || !isRecent) {
    return {
      rule: 'R8',
      mode: getModeByDistance(distanceKm),
      message: 'Mode hors-ligne : conseil basé uniquement sur la distance.',
    };
  }

  const time = new Date(cachedAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  return {
    rule: 'R8',
    mode: getRecommendation(cachedWeather, distanceKm).mode,
    message: `Mode hors-ligne : conseil basé sur la dernière météo enregistrée à ${time}.`,
  };
}

/**
 * Moteur de recommandation : choisit un mode de transport selon la météo et la distance.
 * Les règles sont testées de la plus urgente à la moins urgente : la première vraie gagne.
 */
export function getRecommendation(
  weather,
  distance = 3,
  { isOffline = false, cachedWeather = null, cachedAt = null } = {}
) {
  // Distance invalide (texte, valeur négative...) : on utilise 3 km
  const distanceKm = Number.isFinite(distance) && distance >= 0 ? distance : 3;

  if (isOffline) {
    return getOfflineRecommendation(distanceKm, cachedWeather, cachedAt);
  }

  if (!isValidWeather(weather)) {
    return {
      rule: 'DEFAULT',
      mode: getModeByDistance(distanceKm),
      message: 'Données météo indisponibles ou invalides.',
    };
  }

  const { temperature, precipitation, windSpeed, weatherCode } = weather;

  // R1 : forte pluie ou orage
  if (precipitation >= 2 || HEAVY_RAIN_CODES.includes(weatherCode)) {
    return {
      rule: 'R1',
      mode: 'Tramway / Busway',
      message: 'Fortes pluies détectées : privilégiez le Tramway ou le Busway et évitez les trajets à pied.',
    };
  }

  // R2 : pluie fine ou bruine
  if (precipitation >= 0.1 || LIGHT_RAIN_CODES.includes(weatherCode)) {
    return {
      rule: 'R2',
      mode: 'Tramway / Busway / Bus',
      message: 'Temps pluvieux : optez pour un transport couvert et limitez la marche à moins de 500 m.',
    };
  }

  // R3 : forte chaleur
  if (temperature >= 32) {
    return {
      rule: 'R3',
      mode: 'Tramway / Busway',
      message: 'Forte chaleur : privilégiez le Tramway ou le Busway climatisé pour votre confort.',
    };
  }

  // R4 : vent fort
  if (windSpeed >= 35) {
    return {
      rule: 'R4',
      mode: 'Tramway / Busway',
      message: 'Rafales de vent soutenues : préférez un transport abrité (Tramway ou Busway).',
    };
  }

  // Cas particulier : brouillard
  if (FOG_CODES.includes(weatherCode)) {
    return {
      rule: 'DEFAULT',
      mode: 'Tramway / Busway / Bus',
      message: 'Brouillard détecté : privilégiez un transport en commun.',
    };
  }

  // À partir d'ici, il ne pleut pas, il n'y a ni forte chaleur ni vent fort.

  // R5 : temps doux et trajet court
  if (temperature >= 15 && distanceKm <= 1.5) {
    return {
      rule: 'R5',
      mode: 'Marche à pied',
      message: 'Météo idéale et courte distance : la marche à pied est l’option la plus rapide et agréable.',
    };
  }

  // R6 : temps doux et trajet long
  if (temperature >= 15) {
    return {
      rule: 'R6',
      mode: 'Tramway / Busway / Bus',
      message: 'Conditions favorables sur Casablanca : tous les transports sont adaptés à votre trajet.',
    };
  }

  // R7 : temps frais (moins de 15 °C) et plus de 1 km
  if (distanceKm > 1) {
    return {
      rule: 'R7',
      mode: 'Tramway / Bus',
      message: 'Temps frais : privilégiez le Tramway ou le Bus pour les trajets supérieurs à 1 km.',
    };
  }

  return {
    rule: 'DEFAULT',
    mode: getModeByDistance(distanceKm),
    message: 'Choisissez votre moyen de transport selon la distance et votre confort.',
  };
}
