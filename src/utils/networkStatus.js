/**
 * Détermine l'état de la connexion.
 *
 * Une valeur null signifie que NetInfo n'a pas encore
 * déterminé l'état du réseau.
 */
export function getNetworkStatus(
  state,
  previousStatus = 'unknown'
) {
  if (
    state?.isConnected === false ||
    state?.isInternetReachable === false
  ) {
    return 'offline';
  }

  if (
    state?.isConnected === true ||
    state?.isInternetReachable === true
  ) {
    return 'online';
  }

  return previousStatus;
}