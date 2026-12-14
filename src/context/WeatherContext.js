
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
import { getItem, setItem } from '../services/storageService';
import { STORAGE_KEYS } from '../utils/constants';
import { loadWeatherState } from '../utils/weatherState';

const WeatherContext = createContext(null);

export function WeatherProvider({ children }) {
  const [state, setState] = useState({
    weather: null,
    recommendation: null,
    loading: true,
    error: null,
    isOfflineFallback: false,
  });

  const requestId = useRef(0);

  /**
   * Actualise la meteo et la recommandation.
   * Distance par defaut : 3 km.
   */
  const refreshWeather = useCallback(
    async (distanceKm = 3) => {
      const currentRequest = ++requestId.current;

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

            writeCache: (cache) =>
              setItem(
                STORAGE_KEYS.WEATHER_CACHE,
                cache
              ),
          },

          distanceKm
        );

        // Seule la derniere requete
        // peut modifier le contexte.
        if (currentRequest === requestId.current) {
          setState({
            ...result,
            loading: false,
          });
        }

        return result;
      } finally {
        if (currentRequest === requestId.current) {
          setState((previous) => ({
            ...previous,
            loading: false,
          }));
        }
      }
    },

    []
  );

  // Charger la meteo au lancement.
  useEffect(() => {
    refreshWeather().catch((error) => {
      console.warn('[WeatherContext]', error.message);
    });

    return () => {
      requestId.current++;
    };
  }, [refreshWeather]);

  const value = useMemo(
    () => ({
      weather: state.weather,
      recommendation: state.recommendation,
      loading: state.loading,
      error: state.error,
      isOfflineFallback: state.isOfflineFallback,
      refreshWeather,
    }),

    [state, refreshWeather]
  );

  return (
    <WeatherContext.Provider value={value}>
      {children}
    </WeatherContext.Provider>
  );
}

/**
 * Hook pour acceder au contexte meteo.
 */
export function useWeather() {
  const context = useContext(WeatherContext);

  if (!context) {
    throw new Error(
      'useWeather doit etre utilise dans WeatherProvider.'
    );
  }

  return context;
}

export default WeatherContext;
