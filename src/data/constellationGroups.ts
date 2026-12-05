export interface ConstellationGroup {
  id: string;
  name: string;
  edges: ReadonlyArray<[string, string]>;
  starIds: readonly string[];
  linkedDeepSkyIds?: readonly string[];
}

export const CONSTELLATION_GROUPS: ConstellationGroup[] = [
  {
    id: 'orion',
    name: 'Orion',
    edges: [
      ['betelgeuse', 'bellatrix'],
      ['betelgeuse', 'alnitak'],
      ['bellatrix', 'mintaka'],
      ['mintaka', 'alnilam'],
      ['alnilam', 'alnitak'],
      ['mintaka', 'rigel'],
      ['alnitak', 'saiph'],
      ['saiph', 'rigel'],
    ],
    starIds: ['betelgeuse', 'bellatrix', 'mintaka', 'alnilam', 'alnitak', 'rigel', 'saiph'],
    linkedDeepSkyIds: ['m42-orion'],
  },
  {
    id: 'taurus',
    name: 'Taurus',
    edges: [
      ['aldebaran', 'elnath'],
      ['aldebaran', 'tianguan'],
    ],
    starIds: ['aldebaran', 'elnath', 'tianguan'],
    linkedDeepSkyIds: ['m45-pleiades', 'm1-crab'],
  },
  {
    id: 'ursa-major',
    name: 'Ursa Major',
    edges: [
      ['dubhe', 'merak'],
      ['merak', 'phecda'],
      ['phecda', 'megrez'],
      ['megrez', 'dubhe'],
      ['megrez', 'alioth'],
      ['alioth', 'mizar'],
      ['mizar', 'alkaid'],
    ],
    starIds: ['dubhe', 'merak', 'phecda', 'megrez', 'alioth', 'mizar', 'alkaid'],
  },
  {
    id: 'cassiopeia',
    name: 'Cassiopeia',
    edges: [
      ['caph', 'schedar'],
      ['schedar', 'gamma-cas'],
      ['gamma-cas', 'ruchbah'],
      ['ruchbah', 'segin'],
    ],
    starIds: ['caph', 'schedar', 'gamma-cas', 'ruchbah', 'segin'],
    linkedDeepSkyIds: ['m31-andromeda'],
  },
  {
    id: 'cygnus',
    name: 'Cygnus',
    edges: [
      ['deneb', 'sadr'],
      ['sadr', 'albireo'],
      ['gienah-cyg', 'sadr'],
      ['sadr', 'fawaris'],
    ],
    starIds: ['deneb', 'sadr', 'albireo', 'gienah-cyg', 'fawaris'],
  },
  {
    id: 'lyra',
    name: 'Lyra',
    edges: [
      ['vega', 'sheliak'],
      ['sheliak', 'sulafat'],
      ['sulafat', 'vega'],
    ],
    starIds: ['vega', 'sheliak', 'sulafat'],
    linkedDeepSkyIds: ['m57-ring'],
  },
  {
    id: 'scorpius',
    name: 'Scorpius',
    edges: [
      ['dschubba', 'antares'],
      ['antares', 'shaula'],
    ],
    starIds: ['dschubba', 'antares', 'shaula'],
    linkedDeepSkyIds: ['sgr-a-star'],
  },
  {
    id: 'canis-major',
    name: 'Canis Major',
    edges: [
      ['sirius-a', 'wezen'],
      ['wezen', 'adhara'],
    ],
    starIds: ['sirius-a', 'wezen', 'adhara'],
  },
];
