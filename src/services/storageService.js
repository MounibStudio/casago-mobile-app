import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../utils/constants';

/**
 * Couche de persistance locale partagée par toute l'application.
 *
 * Toutes les opérations sont sérialisées en JSON et encapsulées dans un
 * `try/catch` : une donnée corrompue ou un stockage indisponible ne doit
 * jamais faire planter un écran, on retombe sur une valeur par défaut.
 */

/**
 * Lit une valeur JSON depuis AsyncStorage.
 *
 * @param {string} key Clé (`STORAGE_KEYS.*`)
 * @param {*} fallback Valeur retournée si la clé est absente ou illisible
 * @returns {Promise<*>} Valeur désérialisée ou `fallback`
 */
export async function getItem(key, fallback = null) {
  if (!key) {
    return fallback;
  }

  try {
    const rawValue = await AsyncStorage.getItem(key);

    if (rawValue === null || rawValue === undefined) {
      return fallback;
    }

    try {
      return JSON.parse(rawValue);
    } catch (parseError) {
      // Donnée corrompue (ancien format, écriture partielle) : on la supprime
      // pour éviter de bloquer durablement l'écran qui la consomme.
      await AsyncStorage.removeItem(key).catch(() => {});
      return fallback;
    }
  } catch (error) {
    if (__DEV__) {
      console.warn(`[storageService] lecture impossible pour "${key}"`, error);
    }
    return fallback;
  }
}

/**
 * Écrit une valeur JSON dans AsyncStorage.
 *
 * @param {string} key
 * @param {*} value Valeur sérialisable
 * @returns {Promise<boolean>} `true` si l'écriture a réussi
 */
export async function setItem(key, value) {
  if (!key) {
    return false;
  }

  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    if (__DEV__) {
      console.warn(`[storageService] écriture impossible pour "${key}"`, error);
    }
    return false;
  }
}

/**
 * Supprime une clé.
 *
 * @param {string} key
 * @returns {Promise<boolean>} `true` si la suppression a réussi
 */
export async function removeItem(key) {
  if (!key) {
    return false;
  }

  try {
    await AsyncStorage.removeItem(key);
    return true;
  } catch (error) {
    if (__DEV__) {
      console.warn(`[storageService] suppression impossible pour "${key}"`, error);
    }
    return false;
  }
}

/**
 * Alias explicite de `removeItem` utilisé pour vider une entrée précise.
 *
 * @param {string} key
 * @returns {Promise<boolean>}
 */
export async function clearKey(key) {
  return removeItem(key);
}

/**
 * Supprime toutes les clés gérées par CasaGo (`@casago_*`).
 * Utile à la déconnexion pour ne pas laisser de données utilisateur.
 *
 * @returns {Promise<boolean>} `true` si le nettoyage a réussi
 */
export async function clearAppStorage() {
  try {
    await AsyncStorage.multiRemove(Object.values(STORAGE_KEYS));
    return true;
  } catch (error) {
    if (__DEV__) {
      console.warn('[storageService] nettoyage du stockage impossible', error);
    }
    return false;
  }
}
