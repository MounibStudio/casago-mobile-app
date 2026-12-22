import * as Location from 'expo-location';
import { Platform } from 'react-native';
import { findNearestStop } from '../data/stopCoordinates';
import { isInsideCasablanca } from '../utils/locationHelpers';

/**
 * Récupère la position GPS actuelle de l'utilisateur à Casablanca.
 * Fonctionne sur mobile (Android / iOS) et sur navigateur Web.
 *
 * Retourne toujours un objet simple :
 * - en cas de succès : `{ ok: true, place: { label, latitude, longitude }, nearestStop }`
 * - en cas de refus, GPS coupé ou hors Casablanca : `{ ok: false, error, ... }`
 */
export async function getCurrentCasablancaPosition() {
  try {
    // 1. Sur téléphone, vérifier si la localisation de l'appareil est activée
    if (Platform.OS !== 'web') {
      const enabled = await Location.hasServicesEnabledAsync();
      if (!enabled) {
        return {
          ok: false,
          error: 'Le GPS est désactivé sur votre appareil. Activez la localisation ou saisissez votre départ.',
        };
      }
    }

    // 2. Demander la permission à l'utilisateur
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      return {
        ok: false,
        error: 'Permission GPS refusée. Autorisez la localisation ou tapez une adresse à Casablanca.',
      };
    }

    // 3. Lire la position actuelle
    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

    const latitude = position?.coords?.latitude;
    const longitude = position?.coords?.longitude;

    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      return {
        ok: false,
        error: 'Impossible de lire vos coordonnées GPS pour le moment.',
      };
    }

    // 4. Chercher l'arrêt le plus proche dans nos données locales (sans appel réseau)
    const nearestStop = findNearestStop(latitude, longitude);
    const inside = isInsideCasablanca(latitude, longitude);

    const place = {
      label: inside && nearestStop && nearestStop.distanceMeters <= 600
        ? `Ma position (près de ${nearestStop.stopName})`
        : 'Ma position actuelle',
      latitude,
      longitude,
    };

    // 5. Avertir clairement si l'utilisateur est en dehors de Casablanca
    if (!inside) {
      return {
        ok: false,
        outsideCasablanca: true,
        place,
        error: 'Votre position GPS semble hors de Casablanca : vérifiez le point de départ.',
      };
    }

    return {
      ok: true,
      place,
      nearestStop,
    };
  } catch {
    return {
      ok: false,
      error: 'Erreur lors de la récupération du GPS. Réessayez ou saisissez votre départ.',
    };
  }
}
