import type { MoonKey, PlanetKey, SpacecraftKey } from '../data/celestialCatalog';
import type { LocalizedTextOverlay } from './types';

export const SOL_FR: LocalizedTextOverlay = {
  name: 'Soleil',
  classification: 'Étoile jaune',
  summary: 'Notre étoile. Elle rassemble 99,86 % de la masse du Système Solaire et apporte lumière et chaleur à toutes les planètes.',
};

export const PLANETS_FR: Record<PlanetKey, LocalizedTextOverlay> = {
  mercury: {
    name: 'Mercure',
    classification: 'Planète rocheuse',
    summary: 'La plus petite planète et la plus proche du Soleil. Criblée de cratères, elle alterne journées brûlantes et nuits glaciales.',
  },
  venus: {
    name: 'Vénus',
    classification: 'Planète rocheuse',
    summary: 'La planète la plus chaude du Système Solaire. Ses nuages épais piègent la chaleur comme une serre géante, et elle tourne à l’envers.',
  },
  earth: {
    name: 'Terre',
    classification: 'Monde océanique',
    summary: 'Notre planète — le seul monde connu abritant des océans liquides, un air respirable, des aurores polaires et la vie.',
  },
  mars: {
    name: 'Mars',
    classification: 'Planète rocheuse',
    summary: 'La planète rouge : un désert froid couleur rouille qui abrite le plus grand volcan du Système Solaire et d’immenses canyons asséchés.',
  },
  jupiter: {
    name: 'Jupiter',
    classification: 'Géante gazeuse',
    summary: 'De loin la plus grande planète — une immense boule de gaz rayée de nuages colorés, célèbre pour sa tempête géante : la Grande Tache Rouge.',
  },
  saturn: {
    name: 'Saturne',
    classification: 'Géante gazeuse',
    summary: 'Une géante dorée entourée d’anneaux spectaculaires faits de milliards de blocs de glace et de roche, escortée par plus de 140 lunes.',
  },
  uranus: {
    name: 'Uranus',
    classification: 'Géante de glaces',
    summary: 'Une géante bleu pâle penchée presque complètement sur le côté, qui roule autour du Soleil comme une bille géante.',
  },
  neptune: {
    name: 'Neptune',
    classification: 'Géante de glaces',
    summary: 'La grande planète la plus lointaine — un monde bleu profond et glacial balayé par les vents les plus rapides du Système Solaire, à plus de 2 100 km/h.',
  },
  pluto: {
    name: 'Pluton',
    classification: 'Planète naine',
    summary: 'Un petit monde glacé aux confins du Système Solaire, célèbre pour son grand glacier en forme de cœur et sa grosse lune Charon.',
  },
};

export const MOONS_FR: Record<MoonKey, LocalizedTextOverlay> = {
  moon: {
    name: 'Lune',
    classification: 'Lune rocheuse',
    summary: 'L’unique satellite naturel de la Terre. Elle nous montre toujours la même face et prend une teinte cuivrée lors des éclipses lunaires.',
  },
  phobos: {
    name: 'Phobos',
    classification: 'Lune astéroïde',
    summary: 'Une petite lune cabossée qui frôle Mars de très près et en fait le tour trois fois par jour.',
  },
  deimos: {
    name: 'Déimos',
    classification: 'Lune astéroïde',
    summary: 'La plus petite et la plus éloignée des deux lunes de Mars : un bloc poussiéreux à la gravité si faible qu’un saut suffirait pour s’en échapper.',
  },
  io: {
    name: 'Io',
    classification: 'Lune volcanique',
    summary: 'Le monde le plus volcanique du Système Solaire, parsemé de centaines de volcans actifs réchauffés par l’attraction de Jupiter.',
  },
  europa: {
    name: 'Europe',
    classification: 'Lune océanique',
    summary: 'Une coquille de glace fissurée cachant un immense océan d’eau salée : l’un des meilleurs endroits où chercher la vie ailleurs.',
  },
  ganymede: {
    name: 'Ganymède',
    classification: 'Grande lune glacée',
    summary: 'La plus grande lune du Système Solaire — plus grande que Mercure — et la seule à posséder son propre champ magnétique.',
  },
  callisto: {
    name: 'Callisto',
    classification: 'Vieille lune glacée',
    summary: 'Un monde ancien de roche et de glace couvert de cratères, presque intact depuis quatre milliards d’années.',
  },
  enceladus: {
    name: 'Encelade',
    classification: 'Lune à geysers',
    summary: 'Une lune d’un blanc éclatant qui projette d’immenses geysers d’eau glacée dans l’espace, alimentant l’un des anneaux de Saturne.',
  },
  titan: {
    name: 'Titan',
    classification: 'Grande lune brumeuse',
    summary: 'Enveloppé d’une brume dorée, Titan est la seule lune dotée d’une atmosphère épaisse et de lacs liquides à sa surface.',
  },
  charon: {
    name: 'Charon',
    classification: 'Lune partenaire',
    summary: 'Moitié aussi large que Pluton : les deux mondes glacés dansent l’un autour de l’autre en se montrant toujours la même face.',
  },
};

export const HALLEY_FR: LocalizedTextOverlay = {
  name: 'Comète de Halley',
  designation: 'Comète périodique (1P/Halley)',
  classification: 'Comète célèbre',
  summary: 'La comète la plus connue de l’histoire. Tous les 75 ans, la chaleur du Soleil réveille son noyau glacé et déploie deux queues lumineuses dans le ciel.',
};

export const SPACECRAFT_FR: Record<SpacecraftKey, LocalizedTextOverlay> = {
  iss: {
    name: 'ISS',
    designation: 'Station Spatiale Internationale',
    classification: 'Station spatiale',
    orbitLabel: '408 km au-dessus de la Terre',
    spanMeters: '109 m d’envergure',
    summary: 'Une maison et un laboratoire en orbite pour les astronautes, qui fait plus de 15 fois le tour de la Terre chaque jour.',
  },
  jwst: {
    name: 'JWST',
    designation: 'Télescope Spatial James Webb',
    classification: 'Télescope spatial',
    orbitLabel: '1,5 M km au-delà de la Terre',
    spanMeters: 'Pare-soleil de 21 m',
    summary: 'Le télescope spatial le plus puissant jamais construit. Son grand miroir doré observe les toutes premières galaxies de l’univers.',
  },
  'voyager-1': {
    name: 'Voyager 1',
    designation: 'Sonde interstellaire',
    classification: 'Sonde spatiale',
    orbitLabel: 'Espace interstellaire',
    spanMeters: 'Mât de 13 m',
    summary: 'L’objet humain le plus loin de la Terre, qui file entre les étoiles en emportant un Disque d’Or rempli de sons et de musiques terrestres.',
  },
};
