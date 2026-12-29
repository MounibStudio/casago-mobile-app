/**
 * Traduit l'état donné par NetInfo en 'online' ou 'offline'.
 * NetInfo renvoie null tant qu'il ne sait pas : on garde alors l'état précédent.
 */
export function getNetworkStatus(state, previousStatus = 'unknown') {
  if (state?.isConnected === false || state?.isInternetReachable === false) return 'offline';
  if (state?.isConnected === true || state?.isInternetReachable === true) return 'online';
  return previousStatus;
}
