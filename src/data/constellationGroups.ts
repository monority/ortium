export interface ConstellationGroup {
  id: string;
  name: string;
  edges: ReadonlyArray<[string, string]>;
  starIds: readonly string[];
  linkedDeepSkyIds?: readonly string[];
}

export const CONSTELLATION_GROUPS: ConstellationGroup[] = [
  {
    id: 'orion', name: 'Orion',
    edges: [
      ['betelgeuse', 'bellatrix'], ['betelgeuse', 'alnitak'], ['bellatrix', 'mintaka'],
      ['mintaka', 'alnilam'], ['alnilam', 'alnitak'], ['mintaka', 'rigel'],
      ['alnitak', 'saiph'], ['saiph', 'rigel'],
    ],
    starIds: ['betelgeuse', 'bellatrix', 'mintaka', 'alnilam', 'alnitak', 'rigel', 'saiph'],
    linkedDeepSkyIds: ['m42-orion'],
  },
  {
    id: 'taurus', name: 'Taurus',
    edges: [['aldebaran', 'elnath'], ['aldebaran', 'tianguan']],
    starIds: ['aldebaran', 'elnath', 'tianguan'],
    linkedDeepSkyIds: ['m45-pleiades', 'm1-crab'],
  },
  {
    id: 'ursa-major', name: 'Ursa Major',
    edges: [
      ['dubhe', 'merak'], ['merak', 'phecda'], ['phecda', 'megrez'],
      ['megrez', 'dubhe'], ['megrez', 'alioth'], ['alioth', 'mizar'], ['mizar', 'alkaid'],
    ],
    starIds: ['dubhe', 'merak', 'phecda', 'megrez', 'alioth', 'mizar', 'alkaid'],
  },
  {
    id: 'ursa-minor', name: 'Ursa Minor',
    edges: [['polaris', 'yildun'], ['yildun', 'kochab'], ['kochab', 'pherkad']],
    starIds: ['polaris', 'yildun', 'kochab', 'pherkad'],
  },
  {
    id: 'cassiopeia', name: 'Cassiopeia',
    edges: [['caph', 'schedar'], ['schedar', 'gamma-cas'], ['gamma-cas', 'ruchbah'], ['ruchbah', 'segin']],
    starIds: ['caph', 'schedar', 'gamma-cas', 'ruchbah', 'segin'],
  },
  {
    id: 'cygnus', name: 'Cygnus',
    edges: [['deneb', 'sadr'], ['sadr', 'albireo'], ['gienah-cyg', 'sadr'], ['sadr', 'fawaris']],
    starIds: ['deneb', 'sadr', 'albireo', 'gienah-cyg', 'fawaris'],
  },
  {
    id: 'lyra', name: 'Lyra',
    edges: [['vega', 'sheliak'], ['sheliak', 'sulafat'], ['sulafat', 'vega']],
    starIds: ['vega', 'sheliak', 'sulafat'],
    linkedDeepSkyIds: ['m57-ring'],
  },
  {
    id: 'aquila', name: 'Aquila',
    edges: [['tarazed', 'altair'], ['altair', 'alshain']],
    starIds: ['tarazed', 'altair', 'alshain'],
  },
  {
    id: 'scorpius', name: 'Scorpius',
    edges: [['dschubba', 'antares'], ['antares', 'shaula']],
    starIds: ['dschubba', 'antares', 'shaula'],
    linkedDeepSkyIds: ['sgr-a-star'],
  },
  {
    id: 'sagittarius', name: 'Sagittarius',
    edges: [
      ['kaus-australis', 'kaus-borealis'], ['kaus-borealis', 'nunki'],
      ['nunki', 'ascella'], ['ascella', 'kaus-australis'],
    ],
    starIds: ['kaus-australis', 'kaus-borealis', 'nunki', 'ascella'],
    linkedDeepSkyIds: ['sgr-a-star'],
  },
  {
    id: 'canis-major', name: 'Canis Major',
    edges: [['sirius-a', 'wezen'], ['wezen', 'adhara']],
    starIds: ['sirius-a', 'wezen', 'adhara'],
  },
  {
    id: 'gemini', name: 'Gemini',
    edges: [['castor', 'pollux'], ['pollux', 'wasat'], ['wasat', 'alhena'], ['castor', 'alhena']],
    starIds: ['castor', 'pollux', 'wasat', 'alhena'],
  },
  {
    id: 'leo', name: 'Leo',
    edges: [['regulus', 'algieba'], ['algieba', 'zosma'], ['zosma', 'denebola'], ['regulus', 'denebola']],
    starIds: ['regulus', 'algieba', 'zosma', 'denebola'],
  },
  {
    id: 'pegasus', name: 'Pegasus',
    edges: [
      ['markab', 'scheat'], ['scheat', 'alpheratz'], ['alpheratz', 'algenib'],
      ['algenib', 'markab'], ['markab', 'enif'],
    ],
    starIds: ['markab', 'scheat', 'algenib', 'enif', 'alpheratz'],
  },
  {
    id: 'andromeda', name: 'Andromeda',
    edges: [['alpheratz', 'mirach'], ['mirach', 'almach']],
    starIds: ['alpheratz', 'mirach', 'almach'],
    linkedDeepSkyIds: ['m31-andromeda'],
  },
  {
    id: 'perseus', name: 'Perseus',
    edges: [['mirfak', 'algol'], ['mirfak', 'atik']],
    starIds: ['mirfak', 'algol', 'atik'],
  },
  {
    id: 'auriga', name: 'Auriga',
    edges: [['capella', 'menkalinan'], ['menkalinan', 'elnath'], ['elnath', 'hassaleh'], ['hassaleh', 'capella']],
    starIds: ['capella', 'menkalinan', 'elnath', 'hassaleh'],
  },
  {
    id: 'bootes', name: 'Boötes',
    edges: [['arcturus', 'izar'], ['izar', 'nekkar'], ['nekkar', 'seginus'], ['seginus', 'arcturus']],
    starIds: ['arcturus', 'izar', 'nekkar', 'seginus'],
    linkedDeepSkyIds: ['m13-hercules'],
  },
  {
    id: 'virgo', name: 'Virgo',
    edges: [['spica', 'porrima'], ['porrima', 'vindemiatrix'], ['vindemiatrix', 'spica']],
    starIds: ['spica', 'porrima', 'vindemiatrix'],
  },
  {
    id: 'draco', name: 'Draco',
    edges: [['eltanin', 'rastaban'], ['rastaban', 'thuban']],
    starIds: ['eltanin', 'rastaban', 'thuban'],
  },
  {
    id: 'crux', name: 'Crux',
    edges: [['gacrux', 'acrux'], ['imai', 'mimosa']],
    starIds: ['acrux', 'mimosa', 'gacrux', 'imai'],
  },
  {
    id: 'centaurus', name: 'Centaurus',
    edges: [['rigil-kentaurus', 'hadar'], ['hadar', 'menkent'], ['rigil-kentaurus', 'proxima']],
    starIds: ['rigil-kentaurus', 'hadar', 'menkent', 'proxima'],
  },
];
