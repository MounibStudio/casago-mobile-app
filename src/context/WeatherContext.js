import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { fetchWeather } from '../services/weatherService';

import {
  getItem,
  setItem,
} from '../services/storageService';

import { STORAGE_KEYS } from '../utils/constants';

import { loadWeatherState } from '../utils/weatherState';
import { getNetworkStatus } from '../utils/networkStatus';

const WeatherContext = createContext(null);

const DEFAULT_DISTANCE_KM = 3;

export function WeatherProvider({ children }) {
  const [state, setState] = useState({
    weather: null,
    recommendation: null,
    loading: true,
    error: null,
    isOfflineFallback: false,
    cacheExpiresAt: null,
  });

  const [networkStatus, setNetworkStatus] =
    useState('unknown');

  const networkStatusRef = useRef('unknown');

  const requestId = useRef(0);
  const invalidateRequests = useCallback(() => {
  requestId.current += 1;
}, []);

  const hasStarted = useRef(false);

  const lastDistance = useRef(DEFAULT_DISTANCE_KM);

  /**
   * Actualise la météo.
   * Si le réseau est indisponible, consulte directement le cache.
   */
  const refreshWeather = useCallback(
    async (distanceKm = DEFAULT_DISTANCE_KM) => {
      const currentRequest = ++requestId.current;

      hasStarted.current = true;
      lastDistance.current = distanceKm;

      const forceOffline =
        networkStatusRef.current === 'offline';

      setState((previous) => ({
        ...previous,
        loading: true,
        error: null,
      }));

      try {
        const result = await loadWeatherState(
          {
            fetchWeather,

            readCache: () =>
              getItem(STORAGE_KEYS.WEATHER_CACHE),

            writeCache: (cache) => {
              // Une ancienne requête ne doit pas
              // remplacer le cache d'une requête récente.
              if (
                currentRequest !== requestId.current ||
                networkStatusRef.current === 'offline'
              ) {
                return false;
              }

              return setItem(
                STORAGE_KEYS.WEATHER_CACHE,
                cache
              );
            },
          },

          distanceKm,

          { forceOffline }
        );

        if (currentRequest === requestId.current) {
          setState({
            ...result,
            loading: false,
          });
        }

        return result;
      } catch (error) {
        if (currentRequest === requestId.current) {
          setState((previous) => ({
            ...previous,
            loading: false,
            error:
              error?.message ||
              'Impossible de récupérer la météo.',
          }));
        }

        throw error;
      }
    },

    []
  );

  /**
   * Actualisation automatique avec gestion des erreurs.
   */
  const refreshAutomatically = useCallback(() => {
    refreshWeather(lastDistance.current).catch((error) => {
      if (__DEV__) {
        console.warn(
          '[WeatherContext]',
          error.message
        );
      }
    });
  }, [refreshWeather]);

  /**
   * Reçoit les changements de connexion détectés par NetInfo.
   */
  const updateNetworkStatus = useCallback(
    (connection) => {
      const previous = networkStatusRef.current;

      const next = getNetworkStatus(
        connection,
        previous
      );

      // Aucun changement : aucune requête supplémentaire.
      if (next === previous) {
        return;
      }

      networkStatusRef.current = next;
      setNetworkStatus(next);

      // Perte de connexion : cache local.
      // Retour de connexion : API Open-Meteo.
      refreshAutomatically();
    },

    [refreshAutomatically]
  );

  /**
   * Chargement de secours si NetInfo n'a pas encore
   * fourni d'état réseau au démarrage.
   */
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!hasStarted.current) {
        refreshAutomatically();
      }
    }, 400);

    return () => {
      clearTimeout(timer);
invalidateRequests();
      hasStarted.current = false;
      networkStatusRef.current = 'unknown';
    };
}, [refreshAutomatically, invalidateRequests]);
  /**
   * Si le cache expire pendant que l'application reste ouverte,
   * recalcule la recommandation avec les données disponibles.
   */
  useEffect(() => {
    if (
      !state.isOfflineFallback ||
      !Number.isFinite(state.cacheExpiresAt)
    ) {
      return undefined;
    }

    const remainingTime = Math.max(
      0,
      state.cacheExpiresAt - Date.now()
    );

    const timer = setTimeout(
      refreshAutomatically,
      remainingTime + 10
    );

    return () => clearTimeout(timer);
  }, [
    state.isOfflineFallback,
    state.cacheExpiresAt,
    refreshAutomatically,
  ]);

  const value = useMemo(
    () => ({
      weather: state.weather,
      recommendation: state.recommendation,
      loading: state.loading,
      error: state.error,

      isOfflineFallback: state.isOfflineFallback,

      networkStatus,

      isOffline: networkStatus === 'offline',

      refreshWeather,

      updateNetworkStatus,
    }),

    [
      state,
      networkStatus,
      refreshWeather,
      updateNetworkStatus,
    ]
  );

  return (
    <WeatherContext.Provider value={value}>
      {children}
    </WeatherContext.Provider>
  );
}

export function useWeather() {
  const context = useContext(WeatherContext);

  if (!context) {
    throw new Error(
      'useWeather doit être utilisé dans WeatherProvider.'
    );
  }

  return context;
}

export default WeatherContext;