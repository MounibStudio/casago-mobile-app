import { CACHE_DURATIONS } from './constants.js';
// Moteur de recommandation CasaGo

const HEAVY_RAIN_CODES = [
  61, 63, 65, 80, 81, 82, 95, 96, 99
];

const LIGHT_RAIN_CODES = [51, 53, 55];

function distanceRecommendation(distanceKm) {
  return distanceKm <= 1.5
    ? 'Marche à pied'
    : 'Tramway / Busway / Bus';
}


export function getRecommendation(
  weather,
  distanceKm = 3.0,
  options = {}
) {
  // Verification de la distance
  if (!Number.isFinite(distanceKm) || distanceKm < 0) {
    distanceKm = 3.0;
  }

  const {
    isOffline = false,
    cachedWeather = null,
    cachedAt = null,
  } = options;


  // R8 - Mode hors-ligne
  if (isOffline) {
    const age = Date.now() - new Date(cachedAt).getTime();
    const sixHours = CACHE_DURATIONS.WEATHER;

    if (cachedWeather && cachedAt &&
        age >= 0 && age < sixHours) {
      const recommendation = getRecommendation(
        cachedWeather,
        distanceKm
      );

      const time = new Date(cachedAt).toLocaleTimeString(
        'fr-FR',
        { hour: '2-digit', minute: '2-digit' }
      );

      return {
        rule: 'R8',
        mode: recommendation.mode,
        message: `Mode hors-ligne : conseil basé sur la dernière météo enregistrée à ${time}.`,
      };
    }

    return {
      rule: 'R8',
      mode: distanceRecommendation(distanceKm),
      message: 'Mode hors-ligne : conseil basé uniquement sur la distance.',
    };
  }

  const {
    temperature,
    precipitation,
    windSpeed,
    weatherCode,
  } = weather || {};
  // Vérification des données météorologiques
if (
  !Number.isFinite(temperature) ||
  !Number.isFinite(precipitation) ||
  !Number.isFinite(windSpeed) ||
  !Number.isInteger(weatherCode) ||
  precipitation < 0 ||
  windSpeed < 0
) {
  return {
    rule: 'DEFAULT',
    mode: distanceRecommendation(distanceKm),
    message: 'Données météo indisponibles ou invalides.',
  };
}

  // R1 - Forte pluie ou orage
  if (
    precipitation >= 2 ||
    HEAVY_RAIN_CODES.includes(weatherCode)
  ) {
    return {
      rule: 'R1',
      mode: 'Tramway / Busway',
      message: 'Fortes pluies détectées : privilégiez le Tramway ou le Busway et évitez les trajets à pied.',
    };
  }

  // R2 - Pluie fine ou bruine
  if (
    (precipitation >= 0.1 && precipitation < 2) ||
    LIGHT_RAIN_CODES.includes(weatherCode)
  ) {
    return {
      rule: 'R2',
      mode: 'Tramway / Busway / Bus',
      message: 'Temps pluvieux : optez pour un transport couvert et limitez la marche à moins de 500 m.',
    };
  }

  // R3 - Forte chaleur
  if (temperature >= 32) {
    return {
      rule: 'R3',
      mode: 'Tramway / Busway',
      message: 'Forte chaleur : privilégiez le Tramway ou le Busway climatisé pour votre confort.',
    };
  }

  // R4 - Vent fort
  if (windSpeed >= 35) {
    return {
      rule: 'R4',
      mode: 'Tramway / Busway',
      message: 'Rafales de vent soutenues : préférez un transport abrité (Tramway ou Busway).',
    };
  }

  // Cas particulier - Brouillard
  if ([45, 48].includes(weatherCode)) {
    return {
      rule: 'DEFAULT',
      mode: 'Tramway / Busway / Bus',
      message: 'Brouillard détecté : privilégiez un transport en commun.',
    };
  }

  const isMild =
    temperature >= 15 &&
    temperature < 32 &&
    precipitation < 0.1 &&
    windSpeed < 35;

  // R5 - Temps clément, trajet court
  if (isMild && distanceKm <= 1.5) {
    return {
      rule: 'R5',
      mode: 'Marche à pied',
      message: 'Météo idéale et courte distance : la marche à pied est l’option la plus rapide et agréable.',
    };
  }

  // R6 - Temps clément, trajet long
  if (isMild && distanceKm > 1.5) {
    return {
      rule: 'R6',
      mode: 'Tramway / Busway / Bus',
      message: 'Conditions favorables sur Casablanca : tous les transports sont adaptés à votre trajet.',
    };
  }

  // R7 - Temps frais
  if (
    temperature < 15 &&
    precipitation < 0.1 &&
    distanceKm > 1
  ) {
    return {
      rule: 'R7',
      mode: 'Tramway / Bus',
      message: 'Temps frais : privilégiez le Tramway ou le Bus pour les trajets supérieurs à 1 km.',
    };
  }

  // Recommandation par défaut
  return {
    rule: 'DEFAULT',
    mode: distanceRecommendation(distanceKm),
    message: 'Choisissez votre moyen de transport selon la distance et votre confort.',
  };
}
