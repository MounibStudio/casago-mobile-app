import { colors } from '../theme';

/**
 * Référentiel local du réseau de transport de Casablanca.
 *
 * Sources : Casa Tramway / Casa Busway (2024) et réseau Casabus.
 * Les listes d'arrêts sont volontairement limitées aux arrêts principaux
 * (les lignes de tramway comptent jusqu'à 36 stations).
 *
 * Structure d'une ligne :
 * - id / code        : identifiant unique affiché dans les badges (`T1`, `BW2`, `L07`…)
 * - name             : libellé long
 * - type             : `tramway` | `busway` | `bus`
 * - color            : code couleur officiel du réseau
 * - terminus         : `{ from, to }` dans l'ordre du tracé
 * - frequencyMin     : fréquence moyenne en minutes (heures de pointe)
 * - stops            : arrêts principaux dans l'ordre du tracé
 * - lengthKm         : longueur commerciale de la ligne
 * - stationCount     : nombre total de stations du tracé réel
 */

export const LINE_TYPES = ['tramway', 'busway', 'bus'];

export const LINE_TYPE_LABELS = {
  tramway: 'Tramway',
  busway: 'Busway',
  bus: 'Bus',
};

export const casablancaLines = [
  // ---------------------------------------------------------------------------
  // Tramway
  // ---------------------------------------------------------------------------
  {
    id: 'T1',
    code: 'T1',
    name: 'Tramway T1',
    type: 'tramway',
    color: colors.transport.T1,
    terminus: { from: 'Sidi Moumen', to: 'Lissasfa' },
    frequencyMin: 5,
    lengthKm: 23.5,
    stationCount: 36,
    stops: [
      'Sidi Moumen',
      'Nassim',
      'Mohammed Zefzaf',
      'Centre de maintenance',
      'Hôpital Sidi Moumen',
      'Attacharouk',
      'Okba Ibnou Nafia',
      'Forces Auxiliaires',
      'Hay Raja',
      'Ibn Tachfine',
      'Hay Mohammadi',
      'Achouhada',
      'Ali Yata',
      'Grande Ceinture',
      'Anciens Abattoirs',
      'Bahmad',
      'Gare de Casa-Voyageurs',
      'Place Al Yassir',
      'La Résistance',
      'Mohammed Diouri',
      'Marché Central',
      'Place des Nations-Unies',
      'Place Mohammed V',
      'Avenue Hassan II',
      'Les Hôpitaux',
      'Faculté de Médecine',
      'Abdelmoumen',
      'Bachkou',
      'Mekka',
      "Gare de l'Oasis",
      'Panoramique',
      'Technopark',
      'Zénith',
      'Gare de Casa-Sud',
      'Facultés',
      'Al Laymoun',
      'Lissasfa',
    ],
  },
  {
    id: 'T2',
    code: 'T2',
    name: 'Tramway T2',
    type: 'tramway',
    color: colors.transport.T2,
    terminus: { from: 'Aïn Diab Plage', to: 'Sidi Bernoussi' },
    frequencyMin: 6,
    lengthKm: 22.5,
    stationCount: 33,
    stops: [
      'Aïn Diab Plage',
      'Littoral',
      'Hay Hassani',
      'Sidi Abderrahmane',
      "Cité de l'Air",
      'Abdellah Ben Cherif',
      'Place Financière',
      'Anfa Park',
      'Anfa Clubs',
      'Beauséjour',
      'Ghandi',
      'Riviera',
      'Derb Ghalef',
      'Anoual',
      'Hermitage',
      '2 mars',
      'El Fida',
      'Place Sraghna',
      'Derb Sultan',
      'Hay Farah',
      'Derb Milan',
      'Cimetière Achouhada',
      'Hay Adil',
      'Mdakra',
      'Kissariat Hay Mohammadi',
      'Carrières Centrales',
      'Dar Laman',
      'Wifaq',
      'Al Aman',
      "Préfecture d'Aïn Sebaâ",
      "Gare d'Aïn Sebaâ",
      'Abou Dar Al Ghifari',
      'Sidi Bernoussi',
    ],
  },
  {
    id: 'T3',
    code: 'T3',
    name: 'Tramway T3',
    type: 'tramway',
    color: colors.transport.T3,
    terminus: { from: 'Gare de Casa-Port', to: 'Hay El Wahda' },
    frequencyMin: 6,
    lengthKm: 14,
    stationCount: 20,
    stops: [
      'Gare de Casa-Port',
      'Mohammed Smiha',
      'Place de la Victoire',
      'Derb Tolba',
      'Boulevard Mohammed VI',
      'Al Qods',
      'Hay El Wahda',
    ],
  },
  {
    id: 'T4',
    code: 'T4',
    name: 'Tramway T4',
    type: 'tramway',
    color: colors.transport.T4,
    terminus: { from: 'Parc de la Ligue Arabe', to: 'Mohammed Erradi' },
    frequencyMin: 7,
    lengthKm: 12.5,
    stationCount: 19,
    stops: [
      'Parc de la Ligue Arabe',
      'Place de la Victoire',
      'Oulad Ziane',
      '10 Mars',
      'Anoual',
      'Hay Tissir',
      'Derb Milan',
      'Mohammed Erradi',
    ],
  },

  // ---------------------------------------------------------------------------
  // Busway
  // ---------------------------------------------------------------------------
  {
    id: 'BW1',
    code: 'BW1',
    name: 'Busway BW1',
    type: 'busway',
    color: colors.transport.BW1,
    terminus: { from: 'Omar Al Khiyam', to: 'Salmia 2' },
    frequencyMin: 8,
    lengthKm: 12.5,
    stationCount: 20,
    stops: [
      'Omar Al Khiyam',
      'Sidi Maârouf',
      'Moustakbal',
      'CasaNearShore',
      'Californie',
      'Azzohour',
      'Taddart',
      'Hay Chrifa',
      'Ouled Haddou',
      'Inara',
      'Taza',
      'Sefrou',
      'Al Qods',
      'Amgala',
      'Jardin Sunday',
      'Lahrizi',
      'Al Joulane',
      'Stade Tissima',
      'Sbata',
      'Salmia 2',
    ],
  },
  {
    id: 'BW2',
    code: 'BW2',
    name: 'Busway BW2',
    type: 'busway',
    color: colors.transport.BW2,
    terminus: { from: 'Oulmès', to: 'Oulad Azzouz' },
    frequencyMin: 8,
    lengthKm: 14.5,
    stationCount: 22,
    stops: [
      'Oulmès',
      'Yaacoub El Mansour',
      'CIL',
      'Aéropostale',
      'Les Musées',
      'Oued Oum Rabia',
      'Oued Laou',
      'Oued Beht',
      'Moulouya',
      'Haj Fateh',
      'Essafa',
      'Moulay Touhami',
      'Abouab Oulfa',
      'La Rocade',
      'La Perception',
      "Jardins d'Errahma",
      'Errahma',
      'Oued Sebou',
      'Les Ecoles',
      'Ouled Ahmed',
      'La Ferme',
      'Oulad Azzouz',
    ],
  },

  // ---------------------------------------------------------------------------
  // Bus Casabus (lignes principales)
  // ---------------------------------------------------------------------------
  {
    id: 'L07',
    code: 'L07',
    name: 'Bus L07',
    type: 'bus',
    color: colors.transport.BUS,
    terminus: { from: 'Casa-Port', to: 'Hay Mohammadi' },
    frequencyMin: 15,
    lengthKm: 11,
    stationCount: 24,
    stops: [
      'Casa-Port',
      'Place des Nations-Unies',
      'Marché Central',
      'Mohammed Diouri',
      'Anciens Abattoirs',
      'Hay Mohammadi',
    ],
  },
  {
    id: 'L11',
    code: 'L11',
    name: 'Bus L11',
    type: 'bus',
    color: colors.transport.BUS,
    terminus: { from: 'Place des Nations-Unies', to: "Aïn Sebaâ" },
    frequencyMin: 15,
    lengthKm: 13,
    stationCount: 28,
    stops: [
      'Place des Nations-Unies',
      'La Résistance',
      'Place Al Yassir',
      'Gare de Casa-Voyageurs',
      'Bahmad',
      "Gare d'Aïn Sebaâ",
      'Aïn Sebaâ',
    ],
  },
  {
    id: 'L38',
    code: 'L38',
    name: 'Bus L38',
    type: 'bus',
    color: colors.transport.BUS,
    terminus: { from: 'Maârif', to: 'Sidi Bernoussi' },
    frequencyMin: 12,
    lengthKm: 16,
    stationCount: 32,
    stops: [
      'Maârif',
      'Les Hôpitaux',
      'Avenue Hassan II',
      'Place Mohammed V',
      'Marché Central',
      'Hay Mohammadi',
      'Sidi Bernoussi',
    ],
  },
  {
    id: 'L56',
    code: 'L56',
    name: 'Bus L56',
    type: 'bus',
    color: colors.transport.BUS,
    terminus: { from: 'Place des Nations-Unies', to: 'Hay Hassani' },
    frequencyMin: 15,
    lengthKm: 12,
    stationCount: 26,
    stops: [
      'Place des Nations-Unies',
      'Place Mohammed V',
      'Avenue Hassan II',
      'Abdelmoumen',
      'Anoual',
      'Hay Hassani',
    ],
  },
  {
    id: 'L97B',
    code: 'L97B',
    name: 'Bus L97B',
    type: 'bus',
    color: colors.transport.BUS,
    terminus: { from: 'Lissasfa', to: 'Anoual' },
    frequencyMin: 20,
    lengthKm: 15,
    stationCount: 30,
    stops: ['Lissasfa', 'Facultés', 'Abdelmoumen', 'Anoual'],
  },
];

/**
 * Retourne une ligne par son identifiant (`T1`, `BW2`, `L07`…).
 *
 * @param {string} id
 * @returns {object|undefined}
 */
export function getLineById(id) {
  return casablancaLines.find((line) => line.id === id);
}

/**
 * Retourne les lignes d'un type donné (`tramway`, `busway`, `bus`).
 *
 * @param {'tramway'|'busway'|'bus'} type
 * @returns {object[]}
 */
export function getLinesByType(type) {
  return casablancaLines.filter((line) => line.type === type);
}
