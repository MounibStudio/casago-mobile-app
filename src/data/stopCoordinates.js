/**
 * Coordonnées GPS des arrêts du réseau CasaGo (#43).
 *
 * Clé composite `lineId:stopName` (ex. `T2:Anoual`, `BW1:Al Qods`) : un même nom
 * d'arrêt peut exister sur plusieurs lignes à des endroits différents, on ne
 * l'utilise donc jamais seul. Les noms sont exactement ceux de `casablancaLines.js`.
 *
 * `null` = arrêt pas encore renseigné : le nom n'a pas été trouvé sur la même ligne
 * dans OpenStreetMap.
 *
 * Source : © contributeurs OpenStreetMap (ODbL), extraction Overpass du 20/12/2026.
 * Position = moyenne des points d'arrêt de la ligne (les deux sens).
 */

export const STOP_COORDINATES = {
  // T1
  'T1:Sidi Moumen': { latitude: 33.586958, longitude: -7.501522 },
  'T1:Ennassim': { latitude: 33.584857, longitude: -7.504721 },
  'T1:Mohamed Zefzaf': { latitude: 33.582348, longitude: -7.508667 },
  'T1:Centre de Maintenance': { latitude: 33.579516, longitude: -7.513114 },
  'T1:Hôpital Sidi Moumen': { latitude: 33.576566, longitude: -7.517734 },
  'T1:Attacharouk': { latitude: 33.574075, longitude: -7.524314 },
  'T1:Okba Ibn Nafi': { latitude: 33.572885, longitude: -7.532575 },
  'T1:Forces Auxiliaires': { latitude: 33.574705, longitude: -7.539456 },
  'T1:Hay Raja': { latitude: 33.576658, longitude: -7.54849 },
  'T1:Ibn Tachfine': { latitude: 33.580817, longitude: -7.563404 },
  'T1:Hay Mohammadi': { latitude: 33.585615, longitude: -7.566777 },
  'T1:Achouhada': { latitude: 33.58852, longitude: -7.567732 },
  'T1:Ali Yata': { latitude: 33.591449, longitude: -7.569954 },
  'T1:Grande Ceinture': { latitude: 33.590387, longitude: -7.57376 },
  'T1:Les Anciens Abattoirs': { latitude: 33.590968, longitude: -7.578584 },
  'T1:Bahmad': { latitude: 33.594797, longitude: -7.586467 },
  'T1:Casa Voyageurs': { latitude: 33.590338, longitude: -7.591965 },
  'T1:Place Al Yassir': { latitude: 33.59292, longitude: -7.596931 },
  'T1:La Résistance': { latitude: 33.593464, longitude: -7.603158 },
  'T1:Mohamed Diouri': { latitude: 33.593705, longitude: -7.607767 },
  'T1:Marché Central': { latitude: 33.594587, longitude: -7.612634 },
  'T1:Place des Nations Unies': { latitude: 33.595118, longitude: -7.618099 },
  'T1:Place Mohammed V': { latitude: 33.589633, longitude: -7.619993 },
  'T1:Avenue Hassan II': { latitude: 33.58412, longitude: -7.623058 },
  'T1:Les Hôpitaux': { latitude: 33.580012, longitude: -7.624823 },
  'T1:Faculté de Médecine': { latitude: 33.574921, longitude: -7.625798 },
  'T1:Abdelmoumen': { latitude: 33.570558, longitude: -7.625957 },
  'T1:Bachkou': { latitude: 33.565236, longitude: -7.626829 },
  'T1:Mekka': { latitude: 33.557821, longitude: -7.629803 },
  'T1:Gare Oasis': { latitude: 33.554219, longitude: -7.631243 },
  'T1:Panoramique': { latitude: 33.547174, longitude: -7.631873 },
  'T1:Technopark': { latitude: 33.544604, longitude: -7.638083 },
  'T1:Zénith': { latitude: 33.540754, longitude: -7.64281 },
  'T1:Gare Casa Sud': { latitude: 33.54196, longitude: -7.650651 },
  'T1:Facultés': { latitude: 33.545847, longitude: -7.65717 },
  'T1:Laymoune': { latitude: 33.540087, longitude: -7.666349 },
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
  'T2:Anfa Club': { latitude: 33.561279, longitude: -7.652987 },
  'T2:Beauséjour': { latitude: 33.564329, longitude: -7.64789 },
  'T2:Ghandi': { latitude: 33.568786, longitude: -7.644619 },
  'T2:Riviera': { latitude: 33.570957, longitude: -7.636354 },
  'T2:Derb Ghalef': { latitude: 33.570053, longitude: -7.631667 },
  'T2:Anoual': { latitude: 33.569442, longitude: -7.624929 },
  'T2:Hermitage': { latitude: 33.569217, longitude: -7.617905 },
  'T2:2 Mars': { latitude: 33.569121, longitude: -7.612701 },
  'T2:El Fida': { latitude: 33.566508, longitude: -7.607273 },
  'T2:Place Sraghna': { latitude: 33.569634, longitude: -7.602163 },
  'T2:Derb Sultan': { latitude: 33.572147, longitude: -7.595841 },
  'T2:Hay El Farah': { latitude: 33.571685, longitude: -7.586359 },
  'T2:Derb Milan': { latitude: 33.571981, longitude: -7.580731 },
  'T2:Cimetière Achouhada': { latitude: 33.576598, longitude: -7.574424 },
  'T2:Hay Adil': { latitude: 33.579262, longitude: -7.568151 },
  'T2:Mdakra': { latitude: 33.581226, longitude: -7.563428 },
  'T2:Kissariat Hay Mohammadi': { latitude: 33.587094, longitude: -7.563576 },
  'T2:Carrières Centrales': { latitude: 33.592751, longitude: -7.564455 },
  'T2:Dar Laman': { latitude: 33.593799, longitude: -7.557461 },
  'T2:Wifaq': { latitude: 33.595726, longitude: -7.537894 },
  'T2:Al Amane': { latitude: 33.599205, longitude: -7.532778 },
  'T2:Préfecture Ain Sbaa': { latitude: 33.602112, longitude: -7.529949 },
  'T2:Gare de Ain Sbaa': { latitude: 33.607436, longitude: -7.524324 },
  'T2:Abi Dar El Ghafari': { latitude: 33.606628, longitude: -7.518057 },
  'T2:Sidi Bernoussi': { latitude: 33.610103, longitude: -7.509826 },
  // T3
  'T3:Casa Port': { latitude: 33.598261, longitude: -7.611954 },
  'T3:Mohammed Smiha': { latitude: 33.593173, longitude: -7.608719 },
  'T3:Place de la Victoire': { latitude: 33.58833, longitude: -7.608561 },
  'T3:Mohammed Zerktouni': { latitude: 33.584943, longitude: -7.605937 },
  'T3:Habous': { latitude: 33.578961, longitude: -7.60071 },
  'T3:Garage Allal': { latitude: 33.576031, longitude: -7.599128 },
  'T3:Derb Tolba': { latitude: 33.571212, longitude: -7.596804 },
  'T3:Derb Chorfa': { latitude: 33.566494, longitude: -7.595585 },
  'T3:Abou Chouaib Doukali': { latitude: 33.561775, longitude: -7.594765 },
  'T3:Afriquia': { latitude: 33.554969, longitude: -7.592627 },
  'T3:Dar Attouzani': { latitude: 33.548916, longitude: -7.586525 },
  'T3:Bd Mohammed VI': { latitude: 33.543557, longitude: -7.580817 },
  'T3:6 Novembre': { latitude: 33.546415, longitude: -7.575984 },
  'T3:Abdessalam Ennaciri': { latitude: 33.548387, longitude: -7.57264 },
  'T3:Jardin Alesco': { latitude: 33.550704, longitude: -7.568799 },
  'T3:Hay Lalla Meriem': { latitude: 33.55703, longitude: -7.558409 },
  'T3:Idriss El Allam': { latitude: 33.560767, longitude: -7.551956 },
  'T3:Abdelkader Essahraoui': { latitude: 33.555848, longitude: -7.547608 },
  'T3:10 Mars': { latitude: 33.551887, longitude: -7.55083 },
  'T3:Hay Al Wahda': { latitude: 33.544715, longitude: -7.548905 },
  // T4
  'T4:Parc de la Ligue Arabe': { latitude: 33.588111, longitude: -7.622055 },
  'T4:Mers Sultan': { latitude: 33.587857, longitude: -7.617087 },
  'T4:Jaber Ibn Hayane': { latitude: 33.588796, longitude: -7.607725 },
  'T4:La Gironde': { latitude: 33.587779, longitude: -7.601188 },
  'T4:Ifni': { latitude: 33.584786, longitude: -7.598131 },
  'T4:Aïn Borja': { latitude: 33.580371, longitude: -7.591882 },
  'T4:Gare Oulad Ziane': { latitude: 33.57612, longitude: -7.585876 },
  'T4:Hay Tissir': { latitude: 33.572427, longitude: -7.580578 },
  'T4:Jardin Chtaiba': { latitude: 33.565321, longitude: -7.570943 },
  'T4:Bd Nil': { latitude: 33.56656, longitude: -7.564808 },
  'T4:Hay Assalama': { latitude: 33.568046, longitude: -7.558721 },
  'T4:Mohammed Bouziane': { latitude: 33.563896, longitude: -7.554553 },
  'T4:Driss El Harti': { latitude: 33.560929, longitude: -7.5519 },
  'T4:Hay El Falah': { latitude: 33.563244, longitude: -7.547967 },
  'T4:Faculté Ben Msik': { latitude: 33.566084, longitude: -7.543033 },
  'T4:Mohammed Joudar': { latitude: 33.568416, longitude: -7.53626 },
  'T4:Moulay Rachid': { latitude: 33.571506, longitude: -7.531271 },
  'T4:Zone industrielle': { latitude: 33.570807, longitude: -7.524152 },
  'T4:Mohammed Erradi': { latitude: 33.569236, longitude: -7.518216 },
  // BW1
  'BW1:Omar El Khayam': { latitude: 33.539863, longitude: -7.666629 },
  'BW1:Sidi Maârouf': { latitude: 33.53287, longitude: -7.651288 },
  'BW1:Al Mostakbal': { latitude: 33.531612, longitude: -7.646758 },
  'BW1:Casa Near-Shore': { latitude: 33.530212, longitude: -7.638725 },
  'BW1:Californie': { latitude: 33.531148, longitude: -7.630603 },
  'BW1:Azzohour': { latitude: 33.530454, longitude: -7.623469 },
  'BW1:Taddart': { latitude: 33.532079, longitude: -7.616717 },
  'BW1:Hay Cherifa': { latitude: 33.535005, longitude: -7.609905 },
  'BW1:Oulad Haddou': { latitude: 33.537056, longitude: -7.605352 },
  'BW1:Al Inara': { latitude: 33.539638, longitude: -7.598979 },
  'BW1:Taza': { latitude: 33.541322, longitude: -7.593219 },
  'BW1:Sefrou': { latitude: 33.542281, longitude: -7.58864 },
  'BW1:Al Qods': { latitude: 33.543701, longitude: -7.581924 },
  'BW1:Amgala': { latitude: 33.539971, longitude: -7.578843 },
  'BW1:Jardin Sunday': { latitude: 33.536468, longitude: -7.574374 },
  'BW1:Lahrizi': { latitude: 33.539993, longitude: -7.568476 },
  'BW1:Al Joulane': { latitude: 33.543782, longitude: -7.562157 },
  'BW1:Stade Tessema': { latitude: 33.540892, longitude: -7.558572 },
  'BW1:Sbata': { latitude: 33.538451, longitude: -7.55472 },
  'BW1:Salmia 2': { latitude: 33.537018, longitude: -7.550743 },
  // BW2
  'BW2:Oulmès': { latitude: 33.571567, longitude: -7.648542 },
  'BW2:Yaacoub Al Mansour': { latitude: 33.569601, longitude: -7.652303 },
  'BW2:C.I.L.': { latitude: 33.567322, longitude: -7.656177 },
  'BW2:Aéropostale': { latitude: 33.565648, longitude: -7.659192 },
  'BW2:Les musées': { latitude: 33.565047, longitude: -7.660506 },
  'BW2:Oued Oum Rabia': { latitude: 33.563297, longitude: -7.665037 },
  'BW2:Oued Laou': { latitude: 33.561393, longitude: -7.669805 },
  'BW2:Oued Beht': { latitude: 33.558343, longitude: -7.67941 },
  'BW2:Moulouya': { latitude: 33.556314, longitude: -7.683498 },
  'BW2:Haj Fateh': { latitude: 33.55328, longitude: -7.689862 },
  'BW2:Essafa': { latitude: 33.550921, longitude: -7.69609 },
  'BW2:Moulay Thami': { latitude: 33.548462, longitude: -7.701059 },
  'BW2:Abouab Oulfa': { latitude: 33.546273, longitude: -7.704855 },
  'BW2:La Rocade': { latitude: 33.543843, longitude: -7.709116 },
  'BW2:La Perception': { latitude: 33.537916, longitude: -7.718534 },
  "BW2:Les Jardins D'Errahma": { latitude: 33.534546, longitude: -7.723813 },
  'BW2:Errahma': { latitude: 33.531428, longitude: -7.72876 },
  'BW2:Oued Sebou': { latitude: 33.528591, longitude: -7.733633 },
  'BW2:Les Ecoles': { latitude: 33.526582, longitude: -7.739754 },
  'BW2:Ouled Ahmed': { latitude: 33.524864, longitude: -7.745969 },
  'BW2:La Ferme': { latitude: 33.522509, longitude: -7.751099 },
  'BW2:Ouled Azzouz': { latitude: 33.518596, longitude: -7.757463 },
  // L07
  'L07:Place Maréchal': { latitude: 33.594509, longitude: -7.619491 },
  'L07:Oued Al Makhazine': { latitude: 33.594581, longitude: -7.623797 },
  'L07:Rond Point Mermoz': { latitude: 33.589247, longitude: -7.626218 },
  'L07:BIM Roudani': { latitude: 33.585226, longitude: -7.62993 },
  'L07:Résidence Chifae': { latitude: 33.582637, longitude: -7.632571 },
  'L07:Brahim Roudani, 400': { latitude: 33.580851, longitude: -7.634328 },
  'L07:Laâouina': { latitude: 33.576975, longitude: -7.638259 },
  'L07:Café Ifri': { latitude: 33.574435, longitude: -7.64013 },
  'L07:Résidence Nadia': { latitude: 33.572539, longitude: -7.641577 },
  'L07:PTT Roudani': { latitude: 33.569728, longitude: -7.643801 },
  'L07:Mosquée Al Bathae': { latitude: 33.565859, longitude: -7.644372 },
  'L07:Coc': { latitude: 33.562708, longitude: -7.644549 },
  'L07:Shell - Abdellah Ibrahim': { latitude: 33.558088, longitude: -7.64453 },
  'L07:OCP': { latitude: 33.553501, longitude: -7.644163 },
  'L07:Marjane Californie': { latitude: 33.544578, longitude: -7.642153 },
  'L07:Carrefour Market': { latitude: 33.538119, longitude: -7.643424 },
  'L07:Résidence Bachkou': { latitude: 33.533138, longitude: -7.647072 },
  'L07:Résidence Al Mostakbel': { latitude: 33.529941, longitude: -7.648659 },
  'L07:Café Havana': { latitude: 33.528528, longitude: -7.649078 },
  'L07:Centre Cul. Socio.': { latitude: 33.526326, longitude: -7.650279 },
  'L07:Préfecture Ain Chock': { latitude: 33.523384, longitude: -7.651629 },
  'L07:CNSS Sidi Maârouf': { latitude: 33.519883, longitude: -7.652457 },
  'L07:Résidence Ahali': { latitude: 33.515319, longitude: -7.65495 },
  'L07:Socowel': { latitude: 33.512932, longitude: -7.655993 },
  'L07:Sidi Maârouf': { latitude: 33.507624, longitude: -7.657658 },
  // L11
  'L11:Daouliz': { latitude: 33.602836, longitude: -7.65945 },
  'L11:Clinique Al Andalous': { latitude: 33.597223, longitude: -7.654871 },
  'L11:Club BMCE': { latitude: 33.593641, longitude: -7.65379 },
  'L11:Souk Lahjajma': { latitude: 33.595143, longitude: -7.650509 },
  'L11:Résidence Loubna II': { latitude: 33.597954, longitude: -7.644522 },
  'L11:Souk Bourgogne': { latitude: 33.599415, longitude: -7.642536 },
  'L11:Laâouina Lharra': { latitude: 33.600264, longitude: -7.639661 },
  'L11:Résidence Bouaarfa': { latitude: 33.60077, longitude: -7.636151 },
  'L11:Jardin Bordeaux': { latitude: 33.598914, longitude: -7.631684 },
  'L11:Pharmacie Bordeaux': { latitude: 33.597823, longitude: -7.629391 },
  'L11:Cinéma Verdun': { latitude: 33.595794, longitude: -7.625626 },
  'L11:Place Concorde': { latitude: 33.596254, longitude: -7.622128 },
  'L11:Cinéma Rif': { latitude: 33.596703, longitude: -7.615799 },
  'L11:Colis Postaux': { latitude: 33.596716, longitude: -7.608583 },
  "L11:Cour d'Appel": { latitude: 33.595314, longitude: -7.603483 },
  'L11:Dar LMohami': { latitude: 33.59364, longitude: -7.603615 },
  'L11:Rond-Point De Dakar': { latitude: 33.589821, longitude: -7.603213 },
  'L11:Salhi Bois': { latitude: 33.584733, longitude: -7.598087 },
  'L11:Aswak Assalam Ouled Ziane': { latitude: 33.581814, longitude: -7.593939 },
  'L11:Gare Routière 2': { latitude: 33.575888, longitude: -7.589777 },
  'L11:Mosquée Elkaoutar': { latitude: 33.571768, longitude: -7.593882 },
  'L11:Collège Zineb Nefzawia': { latitude: 33.563212, longitude: -7.587586 },
  'L11:Complexe Éducatif Hassan II': { latitude: 33.559329, longitude: -7.587583 },
  'L11:Zone Urbaine 16 Ben Msick': { latitude: 33.554535, longitude: -7.587576 },
  'L11:Oilibya (Mohammed VI)': { latitude: 33.546649, longitude: -7.584204 },
  'L11:Lydec Dar Touzani': { latitude: 33.549359, longitude: -7.587149 },
  'L11:Mosquée Hosna Mohammed VI': { latitude: 33.544125, longitude: -7.581964 },
  'L11:Wafa Assurances': { latitude: 33.543737, longitude: -7.580485 },
  'L11:Lycée Al-Akhyar': { latitude: 33.546759, longitude: -7.575379 },
  'L11:Station Total (Har)': { latitude: 33.548208, longitude: -7.572939 },
  'L11:Watania Assurance': { latitude: 33.550489, longitude: -7.569164 },
  'L11:Cimetière de Sbata': { latitude: 33.54755, longitude: -7.565093 },
  'L11:Stade Tissima': { latitude: 33.544474, longitude: -7.562059 },
  'L11:Café Basma': { latitude: 33.538701, longitude: -7.555806 },
  'L11:Mosquée Salmia': { latitude: 33.538344, longitude: -7.554219 },
  // L38
  'L38:Hay El Falah': { latitude: 33.559018, longitude: -7.550321 },
  'L38:Cinéma El Falah': { latitude: 33.560479, longitude: -7.551554 },
  'L38:Théâtre Moulay Rachid': { latitude: 33.563805, longitude: -7.554453 },
  'L38:Hay Salama': { latitude: 33.566891, longitude: -7.55759 },
  'L38:Laboratoire Anhiche': { latitude: 33.569295, longitude: -7.559877 },
  'L38:Pharmacie Taha': { latitude: 33.575467, longitude: -7.565218 },
  "L38:Centre Bus Ben M'Sick": { latitude: 33.573912, longitude: -7.575164 },
  'L38:Hay Tissir': { latitude: 33.572633, longitude: -7.579175 },
  'L38:Derb Milan': { latitude: 33.57079, longitude: -7.581109 },
  'L38:Bd De Gaza': { latitude: 33.568754, longitude: -7.584196 },
  'L38:Hay Idrissia': { latitude: 33.566166, longitude: -7.588244 },
  'L38:PTT Hay El Amal': { latitude: 33.567868, longitude: -7.590704 },
  'L38:Mosquée Elkaoutar': { latitude: 33.571768, longitude: -7.593882 },
  'L38:Derb Kabir': { latitude: 33.572208, longitude: -7.595498 },
  'L38:Pharmacie Diouri': { latitude: 33.570129, longitude: -7.601374 },
  'L38:Derb Bouchentouf': { latitude: 33.568573, longitude: -7.603908 },
  'L38:Derb Foukara': { latitude: 33.566415, longitude: -7.607426 },
  'L38:Rachad': { latitude: 33.56645, longitude: -7.609312 },
  'L38:Mosquée El Hoda': { latitude: 33.569543, longitude: -7.612081 },
  'L38:Moulay Idriss I - Gendarmerie': { latitude: 33.572068, longitude: -7.61759 },
  'L38:Lycée Lahlou': { latitude: 33.572128, longitude: -7.62257 },
  'L38:Pasteur': { latitude: 33.574119, longitude: -7.625816 },
  'L38:Café Flay': { latitude: 33.580321, longitude: -7.62472 },
  'L38:CIMR': { latitude: 33.581498, longitude: -7.624273 },
  'L38:Lycée Chaouki': { latitude: 33.585213, longitude: -7.629024 },
  'L38:Twin Centre': { latitude: 33.587538, longitude: -7.632621 },
  'L38:Angle Anfa/Zerktouni': { latitude: 33.591357, longitude: -7.636267 },
  'L38:Résidence Shemsi': { latitude: 33.592528, longitude: -7.637066 },
  'L38:Mosquée Badr': { latitude: 33.593992, longitude: -7.637684 },
  "L38:Restaurant Nid d'Hirondelles": { latitude: 33.598287, longitude: -7.638508 },
  'L38:Maison des Jeunes Zerktouni': { latitude: 33.600001, longitude: -7.63898 },
  'L38:Laâouina Lharra': { latitude: 33.600264, longitude: -7.639661 },
  'L38:OFPPT El Hank': { latitude: 33.603059, longitude: -7.646992 },
  'L38:CF El Hank': { latitude: 33.603848, longitude: -7.650684 },
  'L38:El Hank': { latitude: 33.602887, longitude: -7.653956 },
  // L56
  'L56:Mâarif Oliverie': { latitude: 33.585832, longitude: -7.640534 },
  'L56:St-Vélodrome': { latitude: 33.590378, longitude: -7.646085 },
  "L56:Jardin Val d'Anfa": { latitude: 33.590761, longitude: -7.652933 },
  'L56:Club BMCE': { latitude: 33.593641, longitude: -7.65379 },
  'L56:Souk Lahjajma': { latitude: 33.595143, longitude: -7.650509 },
  'L56:Résidence Loubna II': { latitude: 33.597954, longitude: -7.644522 },
  'L56:Souk Bourgogne': { latitude: 33.599415, longitude: -7.642536 },
  'L56:Laâouina Lharra': { latitude: 33.600264, longitude: -7.639661 },
  'L56:Parc le Lac': { latitude: 33.602567, longitude: -7.635973 },
  'L56:Mosquée Hassan II - Médiathèque': { latitude: 33.604908, longitude: -7.630854 },
  'L56:Derb Tazi': { latitude: 33.606069, longitude: -7.628006 },
  'L56:Sour Jdid': { latitude: 33.605113, longitude: -7.620928 },
  'L56:BD. Houphouët Boigny': { latitude: 33.598648, longitude: -7.614733 },
  'L56:Place Concorde': { latitude: 33.596254, longitude: -7.622128 },
  'L56:ANCFCC Rachidi': { latitude: 33.590717, longitude: -7.621501 },
  'L56:Place de Mers Sultan': { latitude: 33.587744, longitude: -7.617011 },
  'L56:Nouakchott': { latitude: 33.587659, longitude: -7.61359 },
  'L56:Sfax': { latitude: 33.588493, longitude: -7.610671 },
  'L56:Place de la Victoire': { latitude: 33.588391, longitude: -7.608607 },
  'L56:Résidence El-Baida': { latitude: 33.586021, longitude: -7.606863 },
  'L56:Garage Allal': { latitude: 33.576727, longitude: -7.59951 },
  'L56:Kissariat Akhemassi': { latitude: 33.573174, longitude: -7.597801 },
  'L56:Résidence Annacer': { latitude: 33.569168, longitude: -7.59605 },
  'L56:Souk Laâyoun': { latitude: 33.564755, longitude: -7.595282 },
  'L56:Marjane Drissia': { latitude: 33.562829, longitude: -7.593964 },
  'L56:Hay Drissia': { latitude: 33.565399, longitude: -7.586165 },
  'L56:Marché Aux Dattes': { latitude: 33.569771, longitude: -7.579187 },
  'L56:Fourrière BM': { latitude: 33.56712, longitude: -7.578343 },
  'L56:Lycée Ibn Hazem': { latitude: 33.563141, longitude: -7.577267 },
  'L56:Cinéma Othmania': { latitude: 33.560218, longitude: -7.575115 },
  'L56:Espace La Pause': { latitude: 33.561924, longitude: -7.57231 },
  'L56:Café Haouzia': { latitude: 33.563398, longitude: -7.569899 },
  'L56:École Al Akhawayn': { latitude: 33.561959, longitude: -7.566218 },
  'L56:Marché Crio': { latitude: 33.554774, longitude: -7.556167 },
  'L56:Résidence Fady': { latitude: 33.552165, longitude: -7.552804 },
  'L56:Café Planète House': { latitude: 33.55316, longitude: -7.549399 },
  'L56:Résidence El Hamd': { latitude: 33.557208, longitude: -7.542408 },
  'L56:Pharmacie Dokkala': { latitude: 33.559492, longitude: -7.538372 },
  'L56:Lotissement El Baida 2': { latitude: 33.562116, longitude: -7.534086 },
  'L56:Angle Sahraoui/Joudar': { latitude: 33.56562, longitude: -7.52894 },
  'L56:Tacharouk': { latitude: 33.569954, longitude: -7.522534 },
  // L97B
  "L97B:Faculté de Ben M'Sick": { latitude: 33.566255, longitude: -7.542631 },
  'L97B:Hay El Massira': { latitude: 33.563076, longitude: -7.54817 },
  'L97B:Bloc 33 Lalla Meriem': { latitude: 33.560021, longitude: -7.553303 },
  'L97B:Café Challoukh': { latitude: 33.557147, longitude: -7.558153 },
  'L97B:Tribunal Administratif': { latitude: 33.55997, longitude: -7.566349 },
  'L97B:Pharmacie Ibn Zohr': { latitude: 33.557863, longitude: -7.569806 },
  'L97B:Complexe Kamal Zebdi': { latitude: 33.556717, longitude: -7.571688 },
  'L97B:Pharmacie Ibn Rochd': { latitude: 33.554903, longitude: -7.574628 },
  'L97B:Pharmacie Adiba': { latitude: 33.553547, longitude: -7.576829 },
  'L97B:Pharmacie Oceania': { latitude: 33.552328, longitude: -7.578911 },
  'L97B:Hammam El Fen': { latitude: 33.551809, longitude: -7.581392 },
  'L97B:École Frères Safa': { latitude: 33.552227, longitude: -7.583902 },
  'L97B:Lydec 6 Nov': { latitude: 33.551915, longitude: -7.587041 },
  'L97B:Mosquée Yacout': { latitude: 33.550085, longitude: -7.589939 },
  'L97B:Orphelinat Aïn Choc': { latitude: 33.549342, longitude: -7.594606 },
  'L97B:Cinéma Sahra': { latitude: 33.55111, longitude: -7.59914 },
  'L97B:Mosquée Ain Choc': { latitude: 33.553634, longitude: -7.60004 },
  'L97B:Pharmacie Andalouss': { latitude: 33.5541, longitude: -7.603136 },
  'L97B:Hôpital Bouafi': { latitude: 33.558318, longitude: -7.60748 },
  'L97B:Mosquée Sonna': { latitude: 33.561125, longitude: -7.608849 },
  'L97B:Rachad': { latitude: 33.56645, longitude: -7.609312 },
  'L97B:Mosquée El Hoda': { latitude: 33.569543, longitude: -7.612081 },
  'L97B:Moulay Idriss I - Gendarmerie': { latitude: 33.572068, longitude: -7.61759 },
  'L97B:Lycée Lahlou': { latitude: 33.572128, longitude: -7.62257 },
  'L97B:Visabel': { latitude: 33.569591, longitude: -7.628957 },
  'L97B:Derb Ghalef': { latitude: 33.570063, longitude: -7.631813 },
  'L97B:Résidence El Majd': { latitude: 33.572688, longitude: -7.635203 },
  'L97B:Pépinière Derb Ghalef': { latitude: 33.57537, longitude: -7.63434 },
  'L97B:Musée Alsa': { latitude: 33.578909, longitude: -7.634989 },
  'L97B:Complexe Mohammed V': { latitude: 33.581371, longitude: -7.645881 },
  'L97B:Clinique Romandie': { latitude: 33.583172, longitude: -7.650995 },
  'L97B:Pâtisserie La Pensée': { latitude: 33.579806, longitude: -7.654219 },
  'L97B:École La Prairie': { latitude: 33.578221, longitude: -7.656285 },
  'L97B:Institut Sainte Dominique': { latitude: 33.575873, longitude: -7.661173 },
  'L97B:École Supérieure Psy.': { latitude: 33.574178, longitude: -7.664415 },
  'L97B:Handassa': { latitude: 33.573268, longitude: -7.666054 },
  "L97B:L'Académie": { latitude: 33.569517, longitude: -7.667994 },
  'L97B:Polyclinique CNSS Rabia': { latitude: 33.567199, longitude: -7.667521 },
  'L97B:Carr. Schneider': { latitude: 33.564293, longitude: -7.667927 },
  'L97B:Résidences Firdaouss': { latitude: 33.558678, longitude: -7.668423 },
  'L97B:Tribunal': { latitude: 33.555206, longitude: -7.666715 },
  'L97B:Hôpital du Cheikh Khalifa': { latitude: 33.551212, longitude: -7.668809 },
  'L97B:Hay Salam': { latitude: 33.548203, longitude: -7.672394 },
  'L97B:Terminus Hay Salam': { latitude: 33.545397, longitude: -7.674005 },
  'L97B:Camelia': { latitude: 33.540069, longitude: -7.667019 },
  'L97B:Mosquée de Lissasfa - AT': { latitude: 33.534456, longitude: -7.670394 },
  'L97B:Lissasfa': { latitude: 33.531203, longitude: -7.674037 },
};

const EARTH_RADIUS_M = 6371000;
const toRadians = (degrees) => (degrees * Math.PI) / 180;

/** Distance à vol d'oiseau en mètres (formule de haversine). */
export function getDistanceBetween(lat1, lng1, lat2, lng2) {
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

    const distance = getDistanceBetween(lat, lng, coords.latitude, coords.longitude);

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
