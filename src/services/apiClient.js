
import axios from 'axios';
import { API_TIMEOUT_MS } from '../utils/constants.js';

// Client HTTP commun de CasaGo
const apiClient = axios.create({
  timeout: API_TIMEOUT_MS,
});

// Normalisation des erreurs HTTP
export function normalizeApiError(error) {
  const status = error.response?.status ?? null;
  const code = error.code ?? 'UNKNOWN_ERROR';

  let message;

  // Annulation volontaire
  if (code === 'ERR_CANCELED') {
    message = 'La requête a été annulée.';
  }

  // Erreur de timeout
  else if (
    code === 'ECONNABORTED' ||
    code === 'ETIMEDOUT'
  ) {
    message = 'Le délai de réponse est dépassé. Veuillez réessayer.';
  }

  // Erreur réseau
  else if (
    code === 'ERR_NETWORK' ||
    (!error.response && error.request)
  ) {
    message = 'Problème de connexion réseau. Vérifiez votre connexion Internet.';
  }

  // Requête incorrecte
  else if (status === 400) {
    message = 'La requête envoyée est incorrecte.';
  }

  // Authentification nécessaire
  else if (status === 401) {
    message = 'Authentification nécessaire.';
  }

  // Accès refusé
  else if (status === 403) {
    message = 'Accès refusé au service.';
  }

  // Ressource introuvable
  else if (status === 404) {
    message = 'La ressource demandée est introuvable.';
  }

  // Trop de requêtes
  else if (status === 429) {
    message = 'Trop de requêtes. Veuillez réessayer plus tard.';
  }

  // Autres erreurs client
  else if (status >= 400 && status < 500) {
    message = `Erreur de requête (${status}).`;
  }

  // Erreurs serveur
  else if (status >= 500 && status < 600) {
    message = 'Le serveur rencontre un problème. Veuillez réessayer plus tard.';
  }

  // Erreur inconnue
  else {
    message = 'Une erreur inattendue est survenue.';
  }

  const normalizedError = new Error(message);

  normalizedError.code = code;
  normalizedError.status = status;

  return normalizedError;
}

// Intercepteur de réponse
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },

  (error) => {
    return Promise.reject(normalizeApiError(error));
  }
);

export default apiClient;
