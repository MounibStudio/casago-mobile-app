import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Stockage local de l'application (TP6 : AsyncStorage).
 *
 * AsyncStorage ne garde que du texte : on utilise JSON.stringify pour écrire
 * et JSON.parse pour lire. Le try / catch évite de bloquer un écran si le stockage échoue.
 */

/** Affiche le problème dans la console, seulement pendant le développement (__DEV__ est fourni par Expo). */
function warn(message, error) {
  if (__DEV__) console.warn(message, error);
}

/** Lit une valeur. Si elle est absente ou illisible, renvoie `fallback`. */
export async function getItem(key, fallback = null) {
  if (!key) return fallback;

  let text = null;
  try {
    text = await AsyncStorage.getItem(key);
  } catch (error) {
    warn(`Lecture impossible : ${key}`, error);
  }
  if (text === null || text === undefined) return fallback;

  try {
    return JSON.parse(text);
  } catch {
    await removeItem(key); // donnée abîmée : on la supprime pour ne pas bloquer l'écran
    return fallback;
  }
}

/** Enregistre une valeur. Renvoie `true` si l'écriture a réussi. */
export async function setItem(key, value) {
  if (!key) return false;

  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    warn(`Écriture impossible : ${key}`, error);
    return false;
  }
}

/** Supprime une valeur. Renvoie `true` si la suppression a réussi. */
export async function removeItem(key) {
  if (!key) return false;

  try {
    await AsyncStorage.removeItem(key);
    return true;
  } catch (error) {
    warn(`Suppression impossible : ${key}`, error);
    return false;
  }
}

// ---- Cache : éviter de rappeler une API pour une réponse déjà reçue ----

/** Une entrée du cache est récente si son âge ne dépasse pas la durée autorisée. */
export function isFresh(entry, maxAgeMs) {
  return Boolean(entry) && Date.now() - entry.savedAt < maxAgeMs;
}

/** Ajoute une entrée au cache et supprime les anciennes, pour qu'il ne grossisse pas sans fin. */
export async function saveInCache(storageKey, entryKey, data, maxAgeMs) {
  const oldCache = (await getItem(storageKey, {})) || {};
  const newCache = {};

  for (const key of Object.keys(oldCache)) {
    if (isFresh(oldCache[key], maxAgeMs)) newCache[key] = oldCache[key];
  }

  newCache[entryKey] = { savedAt: Date.now(), ...data };
  await setItem(storageKey, newCache);
}
