import axios from 'axios';
import { API_TIMEOUT_MS } from '../utils/constants.js';

// Client axios commun à toutes les API (TP5) : une requête trop longue est abandonnée après 8 s
const apiClient = axios.create({ timeout: API_TIMEOUT_MS });

/** Traduit une erreur technique en message français compréhensible par l'utilisateur. */
function getErrorMessage(error) {
  const status = error.response?.status;

  if (error.code === 'ERR_CANCELED') return 'La requête a été annulée.';
  if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
    return 'Le délai de réponse est dépassé. Veuillez réessayer.';
  }
  // La requête est partie mais aucune réponse n'est revenue
  if (error.code === 'ERR_NETWORK' || (error.request && !error.response)) {
    return 'Problème de connexion réseau. Vérifiez votre connexion Internet.';
  }

  if (status === 400) return 'La requête envoyée est incorrecte.';
  if (status === 401) return 'Authentification nécessaire.';
  if (status === 403) return 'Accès refusé au service.';
  if (status === 404) return 'La ressource demandée est introuvable.';
  if (status === 429) return 'Trop de requêtes. Veuillez réessayer plus tard.';
  if (status >= 400 && status < 500) return `Erreur de requête (${status}).`;
  if (status >= 500 && status < 600) return 'Le serveur rencontre un problème. Veuillez réessayer plus tard.';
  return 'Une erreur inattendue est survenue.';
}

/** Crée l'erreur renvoyée à l'application : message français, code axios et statut HTTP. */
export function normalizeApiError(error) {
  const newError = new Error(getErrorMessage(error));
  newError.code = error.code ?? 'UNKNOWN_ERROR';
  newError.status = error.response?.status ?? null;
  return newError;
}

// Intercepteur (hors TP) : passe par ici à chaque réponse, avant le catch de l'écran.
// Une réponse correcte est rendue telle quelle, une erreur reçoit son message français.
apiClient.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(normalizeApiError(error))
);

export default apiClient;
