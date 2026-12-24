import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { fetchWeather } from '../services/weatherService';
import { getItem, setItem } from '../services/storageService';
import { STORAGE_KEYS } from '../utils/constants';
import { getNetworkStatus } from '../utils/networkStatus';
import { loadWeatherState } from '../utils/weatherState';

const WeatherContext = createContext(null);

const DEFAULT_DISTANCE_KM = 3; // distance utilisée pour le conseil de l'accueil

/**
 * Partage la météo, le conseil de transport et l'état de la connexion.
 *
 * Mode hors-ligne : OfflineNotice prévient ce contexte quand la connexion change.
 * - connexion perdue : on affiche la dernière météo enregistrée (moins de 6 h) ;
 * - connexion retrouvée : on rappelle l'API Open-Meteo.
 */
export function WeatherProvider({ children }) {
  const [state, setState] = useState({
    weather: null,
    recommendation: null,
    loading: true,
    error: null,
    isOfflineFallback: false, // true si la météo affichée vient du cache
    cacheExpiresAt: null,
  });
  const [networkStatus, setNetworkStatus] = useState('unknown');

  // useRef (hors TP) : une valeur gardée entre deux affichages, comme useState,
  // mais que l'on peut lire tout de suite et qui ne redessine pas l'écran.
  const requestId = useRef(0); // numéro de la dernière demande de météo
  const latestStatus = useRef('unknown'); // état de la connexion, lisible tout de suite
  const hasStarted = useRef(false); // une première demande est-elle partie ?
  const lastDistance = useRef(DEFAULT_DISTANCE_KM);

  // useCallback (TP4 partie 7) garde la même fonction, pour ne pas relancer les useEffect
  const refreshWeather = useCallback(async (distanceKm = DEFAULT_DISTANCE_KM) => {
    hasStarted.current = true;
    lastDistance.current = distanceKm;
    requestId.current += 1;
    const myId = requestId.current;
    // Si une demande plus récente est partie entre-temps, on ignore cette réponse
    const isLatest = () => myId === requestId.current;

    setState((previous) => ({ ...previous, loading: true, error: null }));

    try {
      const result = await loadWeatherState(
        {
          fetchWeather,
          readCache: () => getItem(STORAGE_KEYS.WEATHER_CACHE),
          writeCache: async (cache) => {
            if (!isLatest() || latestStatus.current === 'offline') return false;
            return setItem(STORAGE_KEYS.WEATHER_CACHE, cache);
          },
        },
        distanceKm,
        { forceOffline: latestStatus.current === 'offline' }
      );

      if (isLatest()) setState({ ...result, loading: false });
      return result;
    } catch (error) {
      // Erreur imprévue : on arrête le chargement et on garde la météo déjà affichée
      if (isLatest()) {
        const message = error?.message || 'Impossible de récupérer la météo.';
        setState((previous) => ({ ...previous, loading: false, error: message }));
      }
      throw error; // l'écran qui a demandé l'actualisation affiche aussi un message
    }
  }, []);

  /** Actualisation lancée par l'application : personne n'attend l'erreur, on la traite ici. */
  const refreshAutomatically = useCallback(async () => {
    try {
      await refreshWeather(lastDistance.current);
    } catch (error) {
      if (__DEV__) console.warn('[WeatherContext]', error?.message);
    }
  }, [refreshWeather]);

  /** Appelée à chaque changement de connexion détecté par NetInfo. */
  const updateNetworkStatus = useCallback(
    (connection) => {
      const newStatus = getNetworkStatus(connection, latestStatus.current);
      if (newStatus === latestStatus.current) return; // rien n'a changé : pas de nouvelle demande

      latestStatus.current = newStatus;
      setNetworkStatus(newStatus);
      refreshAutomatically();
    },
    [refreshAutomatically]
  );

  // Démarrage : si NetInfo n'a rien signalé après 400 ms, on charge quand même la météo
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!hasStarted.current) refreshAutomatically();
    }, 400);

    return () => {
      clearTimeout(timer);
      requestId.current += 1; // une réponse qui arrive après la fermeture sera ignorée
      hasStarted.current = false;
      latestStatus.current = 'unknown';
    };
  }, [refreshAutomatically]);

  // Hors-ligne : quand la météo enregistrée dépasse 6 h, on recalcule le conseil
  useEffect(() => {
    if (!state.cacheExpiresAt) return;
    const remainingTime = Math.max(0, state.cacheExpiresAt - Date.now());
    const timer = setTimeout(refreshAutomatically, remainingTime + 10);
    return () => clearTimeout(timer);
  }, [state.cacheExpiresAt, refreshAutomatically]);

  const value = {
    ...state,
    networkStatus,
    isOffline: networkStatus === 'offline',
    refreshWeather,
    updateNetworkStatus,
  };

  return <WeatherContext.Provider value={value}>{children}</WeatherContext.Provider>;
}

/** Hook utilisé par les écrans : const { weather, isOffline } = useWeather(); */
export function useWeather() {
  const context = useContext(WeatherContext);
  if (!context) throw new Error('useWeather doit être utilisé dans WeatherProvider.');
  return context;
}
