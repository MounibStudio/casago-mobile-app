import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  getItem,
  removeItem,
  setItem,
} from '../services/storageService';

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

function stopKeyOf(lineId, stopName) {
  return stopName ? stopFavoriteId(lineId, stopName) : lineFavoriteId(lineId);
}

/**
 * Etat global des favoris (trajets + lignes/arrets), persiste hors-ligne
 * dans `STORAGE_KEYS.FAVORITES` (`@casago_favorites`).
 *
 * Toutes les mutations ecrivent immediatement sur le disque : l'ecran
 * Favoris reste utilisable sans reseau, et #26 peut relire un trajet complet.
 */
export function FavoritesProvider({ children }) {
  const [favorites, setFavorites] = useState(EMPTY_FAVORITES);
  const [isLoading, setIsLoading] = useState(true);

  // Reference synchrone : evite les effets de bord dans les updaters React.
  const favoritesRef = useRef(EMPTY_FAVORITES);

  const commit = useCallback((next) => {
    favoritesRef.current = next;
    setFavorites(next);
    setItem(STORAGE_KEYS.FAVORITES, toFavoritesPayload(next));
  }, []);

  // Chargement initial + migration des anciennes cles de #12.
  useEffect(() => {
    let isMounted = true;

    const loadFavorites = async () => {
      try {
        const stored = await getItem(STORAGE_KEYS.FAVORITES, null);

        if (stored) {
          const normalized = normalizeFavorites(stored);

          if (isMounted) {
            favoritesRef.current = normalized;
            setFavorites(normalized);
          }
          return;
        }

        const [legacyLines, legacyRoutes] = await Promise.all([
          getItem(STORAGE_KEYS.FAVORITE_LINES, []),
          getItem(STORAGE_KEYS.FAVORITE_ROUTES, []),
        ]);

        const migrated = migrateLegacyFavorites(legacyLines, legacyRoutes);
        const hasMigrated = migrated.routes.length > 0 || migrated.stops.length > 0;

        if (hasMigrated) {
          const saved = await setItem(
            STORAGE_KEYS.FAVORITES,
            toFavoritesPayload(migrated)
          );

          if (saved) {
            await Promise.all([
              removeItem(STORAGE_KEYS.FAVORITE_LINES),
              removeItem(STORAGE_KEYS.FAVORITE_ROUTES),
            ]);
          }

          if (isMounted) {
            favoritesRef.current = migrated;
            setFavorites(migrated);
          }
        }
      } catch (error) {
        if (__DEV__) {
          console.warn('[FavoritesContext] chargement impossible', error);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadFavorites();

    return () => {
      isMounted = false;
    };
  }, []);

  /** Ajoute/retire un trajet. Retourne `true` s'il est desormais favori. */
  const toggleRouteFavorite = useCallback(
    (route) => {
      const favorite = createRouteFavorite(route);
      const current = favoritesRef.current;
      const exists = current.routes.some((item) => item.id === favorite.id);

      const next = {
        ...current,
        routes: toggleFavoriteInList(current.routes, favorite),
      };

      commit(next);
      return !exists;
    },
    [commit]
  );

  /**
   * Ajoute/retire une ligne (`stopName` absent) ou un arret précis.
   * Accepte aussi directement un identifiant de ligne.
   *
   * @param {{ lineId: string, stopName?: string } | string} target
   */
  const toggleStopFavorite = useCallback(
    (target) => {
      const isLineShorthand = typeof target === 'string';
      const lineId = isLineShorthand ? target : target?.lineId;
      const stopName = isLineShorthand ? null : target?.stopName;

      const favorite = stopName
        ? createStopFavorite(lineId, stopName)
        : createLineFavorite(lineId);

      const current = favoritesRef.current;
      const exists = current.stops.some((item) => item.id === favorite.id);

      const next = {
        ...current,
        stops: toggleFavoriteInList(current.stops, favorite),
      };

      commit(next);
      return !exists;
    },
    [commit]
  );

  /** Un trajet est-il deja en favori ? Accepte un objet route ou un id. */
  const isRouteFavorite = useCallback(
    (routeOrId) => {
      let id = routeOrId;

      if (typeof routeOrId !== 'string') {
        try {
          id = createRouteFavorite(routeOrId).id;
        } catch (error) {
          return false;
        }
      }

      return favorites.routes.some((route) => route.id === id);
    },
    [favorites.routes]
  );

  /**
   * Une ligne/un arret est-il en favori ?
   * Accepte `{ lineId, stopName? }` ou directement un identifiant de ligne.
   */
  const isStopFavorite = useCallback(
    (target) => {
      const isLineShorthand = typeof target === 'string';
      const lineId = isLineShorthand ? target : target?.lineId;
      const stopName = isLineShorthand ? null : target?.stopName;

      if (!lineId) {
        return false;
      }

      const id = stopKeyOf(lineId, stopName);
      return favorites.stops.some((stop) => stop.id === id);
    },
    [favorites.stops]
  );

  /** Retire un favori (trajet ou ligne/arret) par son identifiant. */
  const removeFavorite = useCallback(
    (id) => {
      if (!id) {
        return;
      }

      commit(removeFavoriteById(favoritesRef.current, id));
    },
    [commit]
  );

  const value = useMemo(
    () => ({
      routes: favorites.routes,
      stops: favorites.stops,
      isLoading,
      toggleRouteFavorite,
      toggleStopFavorite,
      isRouteFavorite,
      isStopFavorite,
      removeFavorite,
    }),
    [
      favorites.routes,
      favorites.stops,
      isLoading,
      toggleRouteFavorite,
      toggleStopFavorite,
      isRouteFavorite,
      isStopFavorite,
      removeFavorite,
    ]
  );

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
}

/**
 * Hook d'acces aux favoris. Doit etre utilise sous `<FavoritesProvider>`.
 */
export function useFavorites() {
  const context = useContext(FavoritesContext);

  if (!context) {
    throw new Error('useFavorites doit etre utilise dans FavoritesProvider.');
  }

  return context;
}

export default FavoritesContext;
