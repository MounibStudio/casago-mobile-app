import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { getItem, removeItem, setItem } from '../services/storageService';
import { STORAGE_KEYS } from '../utils/constants';
import {
  EMPTY_FAVORITES,
  createLineFavorite,
  createRouteFavorite,
  createStopFavorite,
  lineFavoriteId,
  migrateLegacyFavorites,
  normalizeFavorites,
  removeFavoriteById,
  stopFavoriteId,
  toFavoritesPayload,
  toggleFavoriteInList,
} from '../utils/favorites';

const FavoritesContext = createContext(null);

/**
 * Récupère les favoris d'une ancienne version de l'application, puis efface les anciennes clés.
 * Renvoie `null` s'il n'y a rien à récupérer.
 */
async function importOldFavorites() {
  const oldLines = await getItem(STORAGE_KEYS.FAVORITE_LINES, []);
  const oldRoutes = await getItem(STORAGE_KEYS.FAVORITE_ROUTES, []);
  const favorites = migrateLegacyFavorites(oldLines, oldRoutes);

  if (favorites.routes.length === 0 && favorites.stops.length === 0) return null;

  // On efface les anciennes clés seulement si l'enregistrement a réussi
  const saved = await setItem(STORAGE_KEYS.FAVORITES, toFavoritesPayload(favorites));
  if (saved) {
    await removeItem(STORAGE_KEYS.FAVORITE_LINES);
    await removeItem(STORAGE_KEYS.FAVORITE_ROUTES);
  }
  return favorites;
}

/**
 * Partage les favoris avec toute l'application (TP4 : contexte).
 * Ils sont enregistrés sur le téléphone, donc disponibles sans Internet (TP6 : AsyncStorage).
 */
export function FavoritesProvider({ children }) {
  const [favorites, setFavorites] = useState(EMPTY_FAVORITES); // { routes: [], stops: [] }
  const [isLoading, setIsLoading] = useState(true);

  // useRef (hors TP) garde la liste la plus récente, lisible tout de suite :
  // si l'on touche deux étoiles très vite, le second appui n'efface pas le premier.
  const latest = useRef(EMPTY_FAVORITES);

  const show = (newFavorites) => {
    latest.current = newFavorites;
    setFavorites(newFavorites);
  };

  // Chargement au démarrage, une seule fois
  useEffect(() => {
    const loadFavorites = async () => {
      try {
        const saved = await getItem(STORAGE_KEYS.FAVORITES);
        const loaded = saved ? normalizeFavorites(saved) : await importOldFavorites();
        if (loaded) show(loaded);
      } catch (error) {
        if (__DEV__) console.warn('Chargement des favoris impossible', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadFavorites();
  }, []);

  // Comme « sauver » dans le TP6 : l'état pour l'écran, AsyncStorage pour plus tard
  const save = (newFavorites) => {
    show(newFavorites);
    setItem(STORAGE_KEYS.FAVORITES, toFavoritesPayload(newFavorites));
  };

  /** Ajoute le trajet aux favoris, ou le retire s'il y est déjà. */
  const toggleRouteFavorite = (route) => {
    const favorite = createRouteFavorite(route);
    const { routes, stops } = latest.current;
    save({ routes: toggleFavoriteInList(routes, favorite), stops });
  };

  /** Ajoute ou retire une ligne entière (sans stopName) ou un arrêt précis. */
  const toggleStopFavorite = ({ lineId, stopName }) => {
    const favorite = stopName ? createStopFavorite(lineId, stopName) : createLineFavorite(lineId);
    const { routes, stops } = latest.current;
    save({ routes, stops: toggleFavoriteInList(stops, favorite) });
  };

  const removeFavorite = (id) => {
    if (id) save(removeFavoriteById(latest.current, id));
  };

  const isRouteFavorite = (route) => {
    try {
      const { id } = createRouteFavorite(route);
      return favorites.routes.some((item) => item.id === id);
    } catch {
      return false; // trajet incomplet : il ne peut pas être en favori
    }
  };

  const isStopFavorite = ({ lineId, stopName }) => {
    if (!lineId) return false;
    const id = stopName ? stopFavoriteId(lineId, stopName) : lineFavoriteId(lineId);
    return favorites.stops.some((item) => item.id === id);
  };

  const value = {
    routes: favorites.routes,
    stops: favorites.stops,
    isLoading,
    toggleRouteFavorite,
    toggleStopFavorite,
    isRouteFavorite,
    isStopFavorite,
    removeFavorite,
  };

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

/** Hook utilisé par les écrans : const { routes, stops } = useFavorites(); */
export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error('useFavorites doit etre utilise dans FavoritesProvider.');
  return context;
}
