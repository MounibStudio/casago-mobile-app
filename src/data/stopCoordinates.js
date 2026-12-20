/**
 * Coordonnées GPS des arrêts du réseau CasaGo (#43).
 *
 * Clé composite `lineId:stopName` (ex. `T2:Anoual`, `BW1:Al Qods`) : un même nom
 * d'arrêt peut exister sur plusieurs lignes à des endroits différents, on ne
 * l'utilise donc jamais seul. Les noms sont exactement ceux de `casablancaLines.js`.
 *
 * `null` = arrêt pas encore renseigné : le nom n'a pas été trouvé sur la même ligne
 * dans OpenStreetMap (surtout les lignes de bus, dont les arrêts ne correspondent pas).
 *
 * Source : © contributeurs OpenStreetMap (ODbL), extraction Overpass du 20/12/2026.
 * Position = moyenne des points d'arrêt de la ligne (les deux sens).
 */

export const STOP_COORDINATES = {
  // T1
  'T1:Sidi Moumen': { latitude: 33.586958, longitude: -7.501522 },
  'T1:Nassim': { latitude: 33.584857, longitude: -7.504721 },
  'T1:Mohammed Zefzaf': { latitude: 33.582348, longitude: -7.508667 },
  'T1:Centre de maintenance': { latitude: 33.579516, longitude: -7.513114 },
  'T1:Hôpital Sidi Moumen': { latitude: 33.576566, longitude: -7.517734 },
  'T1:Attacharouk': { latitude: 33.574075, longitude: -7.524314 },
  'T1:Okba Ibnou Nafia': { latitude: 33.572885, longitude: -7.532575 },
  'T1:Forces Auxiliaires': { latitude: 33.574705, longitude: -7.539456 },
  'T1:Hay Raja': { latitude: 33.576658, longitude: -7.54849 },
  'T1:Ibn Tachfine': { latitude: 33.580817, longitude: -7.563404 },
  'T1:Hay Mohammadi': { latitude: 33.585615, longitude: -7.566777 },
  'T1:Achouhada': { latitude: 33.58852, longitude: -7.567732 },
  'T1:Ali Yata': { latitude: 33.591449, longitude: -7.569954 },
  'T1:Grande Ceinture': { latitude: 33.590387, longitude: -7.57376 },
  'T1:Anciens Abattoirs': { latitude: 33.590968, longitude: -7.578584 },
  'T1:Bahmad': { latitude: 33.594797, longitude: -7.586467 },
  'T1:Gare de Casa-Voyageurs': { latitude: 33.590338, longitude: -7.591965 },
  'T1:Place Al Yassir': { latitude: 33.59292, longitude: -7.596931 },
  'T1:La Résistance': { latitude: 33.593464, longitude: -7.603158 },
  'T1:Mohammed Diouri': { latitude: 33.593705, longitude: -7.607767 },
  'T1:Marché Central': { latitude: 33.594587, longitude: -7.612634 },
  'T1:Place des Nations-Unies': { latitude: 33.595118, longitude: -7.618099 },
  'T1:Place Mohammed V': { latitude: 33.589633, longitude: -7.619993 },
  'T1:Avenue Hassan II': { latitude: 33.58412, longitude: -7.623058 },
  'T1:Les Hôpitaux': { latitude: 33.580012, longitude: -7.624823 },
  'T1:Faculté de Médecine': { latitude: 33.574921, longitude: -7.625798 },
  'T1:Abdelmoumen': { latitude: 33.570558, longitude: -7.625957 },
  'T1:Bachkou': { latitude: 33.565236, longitude: -7.626829 },
  'T1:Mekka': { latitude: 33.557821, longitude: -7.629803 },
  "T1:Gare de l'Oasis": { latitude: 33.554219, longitude: -7.631243 },
  'T1:Panoramique': { latitude: 33.547174, longitude: -7.631873 },
  'T1:Technopark': null,
  'T1:Zénith': { latitude: 33.540754, longitude: -7.64281 },
  'T1:Gare de Casa-Sud': { latitude: 33.54196, longitude: -7.650651 },
  'T1:Facultés': { latitude: 33.545847, longitude: -7.65717 },
  'T1:Al Laymoun': { latitude: 33.540087, longitude: -7.666349 },
  'T1:Lissasfa': { latitude: 33.535049, longitude: -7.670056 },
  // T2
  'T2:Aïn Diab Plage': { latitude: 33.587425, longitude: -7.68083 },
  'T2:Littoral': { latitude: 33.58094, longitude: -7.674822 },
  'T2:Hay Hassani': { latitude: 33.576559, longitude: -7.672947 },
  'T2:Sidi Abderrahmane': { latitude: 33.571949, longitude: -7.669401 },
  "T2:Cité de l'Air": { latitude: 33.568195, longitude: -7.664196 },
  'T2:Abdellah Ben Cherif': { latitude: 33.565873, longitude: -7.660303 },
  'T2:Place Financière': { latitude: 33.562308, longitude: -7.660895 },
  'T2:Anfa Park': { latitude: 33.559746, longitude: -7.657488 },
  'T2:Anfa Clubs': { latitude: 33.561279, longitude: -7.652987 },
  'T2:Beauséjour': { latitude: 33.564329, longitude: -7.64789 },
  'T2:Ghandi': { latitude: 33.568786, longitude: -7.644619 },
  'T2:Riviera': { latitude: 33.570957, longitude: -7.636354 },
  'T2:Derb Ghalef': { latitude: 33.570053, longitude: -7.631667 },
  'T2:Anoual': { latitude: 33.569442, longitude: -7.624929 },
  'T2:Hermitage': { latitude: 33.569217, longitude: -7.617905 },
  'T2:2 mars': { latitude: 33.569121, longitude: -7.612701 },
  'T2:El Fida': { latitude: 33.566508, longitude: -7.607273 },
  'T2:Place Sraghna': { latitude: 33.569634, longitude: -7.602163 },
  'T2:Derb Sultan': { latitude: 33.572147, longitude: -7.595841 },
  'T2:Hay Farah': { latitude: 33.571685, longitude: -7.586359 },
  'T2:Derb Milan': { latitude: 33.571981, longitude: -7.580731 },
  'T2:Cimetière Achouhada': { latitude: 33.576598, longitude: -7.574424 },
  'T2:Hay Adil': { latitude: 33.579262, longitude: -7.568151 },
  'T2:Mdakra': { latitude: 33.581226, longitude: -7.563428 },
  'T2:Kissariat Hay Mohammadi': { latitude: 33.587094, longitude: -7.563576 },
  'T2:Carrières Centrales': { latitude: 33.592751, longitude: -7.564455 },
  'T2:Dar Laman': { latitude: 33.593799, longitude: -7.557461 },
  'T2:Wifaq': { latitude: 33.595726, longitude: -7.537894 },
  'T2:Al Aman': { latitude: 33.599205, longitude: -7.532778 },
  "T2:Préfecture d'Aïn Sebaâ": { latitude: 33.602112, longitude: -7.529949 },
  "T2:Gare d'Aïn Sebaâ": { latitude: 33.607436, longitude: -7.524324 },
  'T2:Abou Dar Al Ghifari': { latitude: 33.606628, longitude: -7.518057 },
  'T2:Sidi Bernoussi': { latitude: 33.610103, longitude: -7.509826 },
  // T3
  'T3:Gare de Casa-Port': { latitude: 33.598261, longitude: -7.611954 },
  'T3:Mohammed Smiha': { latitude: 33.593173, longitude: -7.608719 },
  'T3:Place de la Victoire': { latitude: 33.58833, longitude: -7.608561 },
  'T3:Derb Tolba': { latitude: 33.571212, longitude: -7.596804 },
  'T3:Boulevard Mohammed VI': { latitude: 33.543557, longitude: -7.580817 },
  'T3:Al Qods': null,
  'T3:Hay El Wahda': { latitude: 33.544715, longitude: -7.548905 },
  // T4
  'T4:Parc de la Ligue Arabe': { latitude: 33.588111, longitude: -7.622055 },
  'T4:Place de la Victoire': null,
  'T4:Oulad Ziane': { latitude: 33.57612, longitude: -7.585876 },
  'T4:10 Mars': null,
  'T4:Anoual': null,
  'T4:Hay Tissir': { latitude: 33.572427, longitude: -7.580578 },
  'T4:Derb Milan': null,
  'T4:Mohammed Erradi': { latitude: 33.569236, longitude: -7.518216 },
  // BW1
  'BW1:Omar Al Khiyam': { latitude: 33.539863, longitude: -7.666629 },
  'BW1:Sidi Maârouf': { latitude: 33.532912, longitude: -7.651269 },
  'BW1:Moustakbal': { latitude: 33.531612, longitude: -7.646758 },
  'BW1:CasaNearShore': { latitude: 33.530212, longitude: -7.638725 },
  'BW1:Californie': { latitude: 33.531148, longitude: -7.630603 },
  'BW1:Azzohour': { latitude: 33.530454, longitude: -7.623469 },
  'BW1:Taddart': { latitude: 33.532079, longitude: -7.616717 },
  'BW1:Hay Chrifa': { latitude: 33.535005, longitude: -7.609905 },
  'BW1:Ouled Haddou': { latitude: 33.537056, longitude: -7.605352 },
  'BW1:Inara': { latitude: 33.539638, longitude: -7.598979 },
  'BW1:Taza': { latitude: 33.541322, longitude: -7.593219 },
  'BW1:Sefrou': { latitude: 33.542281, longitude: -7.58864 },
  'BW1:Al Qods': { latitude: 33.543701, longitude: -7.581924 },
  'BW1:Amgala': { latitude: 33.539971, longitude: -7.578843 },
  'BW1:Jardin Sunday': null,
  'BW1:Lahrizi': { latitude: 33.54, longitude: -7.56856 },
  'BW1:Al Joulane': { latitude: 33.543782, longitude: -7.562157 },
  'BW1:Stade Tissima': { latitude: 33.540892, longitude: -7.558572 },
  'BW1:Sbata': { latitude: 33.538451, longitude: -7.55472 },
  'BW1:Salmia 2': { latitude: 33.537018, longitude: -7.550743 },
  // BW2
  'BW2:Oulmès': { latitude: 33.571567, longitude: -7.648542 },
  'BW2:Yaacoub El Mansour': null,
  'BW2:CIL': { latitude: 33.567322, longitude: -7.656177 },
  'BW2:Aéropostale': null,
  'BW2:Les Musées': { latitude: 33.565047, longitude: -7.660506 },
  'BW2:Oued Oum Rabia': { latitude: 33.563297, longitude: -7.665037 },
  'BW2:Oued Laou': { latitude: 33.561393, longitude: -7.669805 },
  'BW2:Oued Beht': { latitude: 33.558343, longitude: -7.67941 },
  'BW2:Moulouya': { latitude: 33.556314, longitude: -7.683498 },
  'BW2:Haj Fateh': { latitude: 33.55328, longitude: -7.689862 },
  'BW2:Essafa': { latitude: 33.550921, longitude: -7.69609 },
  'BW2:Moulay Touhami': { latitude: 33.548462, longitude: -7.701059 },
  'BW2:Abouab Oulfa': null,
  'BW2:La Rocade': { latitude: 33.543843, longitude: -7.709116 },
  'BW2:La Perception': { latitude: 33.537916, longitude: -7.718534 },
  "BW2:Jardins d'Errahma": { latitude: 33.534546, longitude: -7.723813 },
  'BW2:Errahma': { latitude: 33.531428, longitude: -7.72876 },
  'BW2:Oued Sebou': { latitude: 33.528591, longitude: -7.733633 },
  'BW2:Les Ecoles': { latitude: 33.526582, longitude: -7.739754 },
  'BW2:Ouled Ahmed': { latitude: 33.524864, longitude: -7.745969 },
  'BW2:La Ferme': { latitude: 33.522509, longitude: -7.751099 },
  'BW2:Oulad Azzouz': { latitude: 33.518596, longitude: -7.757463 },
  // L07
  'L07:Casa-Port': null,
  'L07:Place des Nations-Unies': null,
  'L07:Marché Central': null,
  'L07:Mohammed Diouri': null,
  'L07:Anciens Abattoirs': null,
  'L07:Hay Mohammadi': null,
  // L11
  'L11:Place des Nations-Unies': null,
  'L11:La Résistance': null,
  'L11:Place Al Yassir': null,
  'L11:Gare de Casa-Voyageurs': null,
  'L11:Bahmad': null,
  "L11:Gare d'Aïn Sebaâ": null,
  'L11:Aïn Sebaâ': null,
  // L38
  'L38:Maârif': null,
  'L38:Les Hôpitaux': null,
  'L38:Avenue Hassan II': null,
  'L38:Place Mohammed V': null,
  'L38:Marché Central': null,
  'L38:Hay Mohammadi': null,
  'L38:Sidi Bernoussi': null,
  // L56
  'L56:Place des Nations-Unies': null,
  'L56:Place Mohammed V': null,
  'L56:Avenue Hassan II': null,
  'L56:Abdelmoumen': null,
  'L56:Anoual': null,
  'L56:Hay Hassani': null,
  // L97B
  'L97B:Lissasfa': { latitude: 33.531203, longitude: -7.674037 },
  'L97B:Facultés': null,
  'L97B:Abdelmoumen': null,
  'L97B:Anoual': null,
};

const EARTH_RADIUS_M = 6371000;
const toRadians = (degrees) => (degrees * Math.PI) / 180;

/** Distance à vol d'oiseau en mètres (formule de haversine). */
function distanceMeters(lat1, lng1, lat2, lng2) {
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLng / 2) ** 2;

  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h));
}

/**
 * Coordonnées d'un arrêt d'une ligne.
 *
 * @returns {{ latitude: number, longitude: number } | null} `null` si l'arrêt n'est pas renseigné
 */
export function getStopCoordinates(lineId, stopName) {
  return STOP_COORDINATES[`${lineId}:${stopName}`] ?? null;
}

/**
 * Arrêt renseigné le plus proche d'un point, sur une ligne ou sur tout le réseau.
 *
 * @param {number} lat
 * @param {number} lng
 * @param {string} [lineId] Ligne à chercher (toutes les lignes si absent)
 * @returns {{ lineId: string, stopName: string, latitude: number, longitude: number,
 *   distanceMeters: number } | null} `null` si aucun arrêt n'est renseigné
 */
export function findNearestStop(lat, lng, lineId) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return null;
  }

  let nearest = null;

  for (const [key, coords] of Object.entries(STOP_COORDINATES)) {
    const separator = key.indexOf(':');
    const keyLineId = key.slice(0, separator);

    if (!coords || (lineId && keyLineId !== lineId)) {
      continue;
    }

    const distance = distanceMeters(lat, lng, coords.latitude, coords.longitude);

    if (!nearest || distance < nearest.distanceMeters) {
      nearest = {
        lineId: keyLineId,
        stopName: key.slice(separator + 1),
        latitude: coords.latitude,
        longitude: coords.longitude,
        distanceMeters: Math.round(distance),
      };
    }
  }

  return nearest;
}
