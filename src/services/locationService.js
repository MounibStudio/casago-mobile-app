import * as Location from 'expo-location';
import { Platform } from 'react-native';
import { findNearestStop } from '../data/stopCoordinates';
import { isInsideCasablanca } from '../utils/locationHelpers';

/**
 * Lit la position GPS de l'utilisateur (expo-location, hors TP).
 * Renvoie `{ place }` si tout va bien, sinon `{ error }` avec un message à afficher.
 */
export async function getCurrentCasablancaPosition() {
  try {
    // 1. Sur téléphone, vérifier que le GPS est allumé
    if (Platform.OS !== 'web' && !(await Location.hasServicesEnabledAsync())) {
      return {
        error: 'Le GPS est désactivé sur votre appareil. Activez la localisation ou saisissez votre départ.',
      };
    }

    // 2. Demander l'autorisation à l'utilisateur
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      return {
        error: 'Permission GPS refusée. Autorisez la localisation ou tapez une adresse à Casablanca.',
      };
    }

    // 3. Lire la position
    const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    const { latitude, longitude } = position?.coords ?? {};

    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      return { error: 'Impossible de lire vos coordonnées GPS pour le moment.' };
    }
    if (!isInsideCasablanca(latitude, longitude)) {
      return { error: 'Votre position GPS semble hors de Casablanca : vérifiez le point de départ.' };
    }

    // 4. Nommer la position avec l'arrêt le plus proche, s'il est à moins de 600 m
    const nearestStop = findNearestStop(latitude, longitude);
    const label =
      nearestStop?.distanceMeters <= 600
        ? `Ma position (près de ${nearestStop.stopName})`
        : 'Ma position actuelle';

    return { place: { label, latitude, longitude } };
  } catch {
    return { error: 'Erreur lors de la récupération du GPS. Réessayez ou saisissez votre départ.' };
  }
}
