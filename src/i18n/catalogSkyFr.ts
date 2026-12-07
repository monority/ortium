import type { SpectralKey } from '../data/spectralCatalog';
import type { LocalizedTextOverlay } from './types';

export const SPECTRAL_LABELS_FR: Record<SpectralKey, string> = {
  O: 'Classe O · Géante bleue',
  A: 'Classe A · Blanc-bleu',
  G: 'Classe G · Or solaire',
  K: 'Classe K · Ambre chaud',
  M: 'Classe M · Braise rouge',
};

export const CONSTELLATION_NAMES_FR: Record<string, string> = {
  Orion: 'Orion',
  Taurus: 'Taureau',
  'Ursa Major': 'Grande Ourse',
  'Ursa Minor': 'Petite Ourse',
  Cassiopeia: 'Cassiopée',
  Cygnus: 'Cygne',
  Lyra: 'Lyre',
  Aquila: 'Aigle',
  Scorpius: 'Scorpion',
  Sagittarius: 'Sagittaire',
  'Canis Major': 'Grand Chien',
  Gemini: 'Gémeaux',
  Leo: 'Lion',
  Pegasus: 'Pégase',
  Andromeda: 'Andromède',
  Perseus: 'Persée',
  Auriga: 'Cocher',
  'Boötes': 'Bouvier',
  Virgo: 'Vierge',
  Draco: 'Dragon',
  Crux: 'Croix du Sud',
  Centaurus: 'Centaure',
  Hercules: 'Hercule',
};

export const DEEP_SKY_FR: Record<string, LocalizedTextOverlay> = {
  'm42-orion': {
    name: 'Nébuleuse d’Orion',
    classification: 'Nébuleuse diffuse en émission',
    spectrum: 'H-α · O-III · Poussières',
    note: 'Pouponnière stellaire volumétrique sculptée autour du Trapèze, traversée de piliers de poussières sombres sur fond de gaz H-α et O-III.',
  },
  'm45-pleiades': {
    name: 'Les Pléiades',
    classification: 'Amas ouvert d’étoiles',
    spectrum: 'Réflexion · Type B',
    note: 'Sept étoiles sœurs bleues de type B dérivant à travers des filaments soyeux de poussières interstellaires bleu saphir.',
  },
  'm1-crab': {
    name: 'Nébuleuse du Crabe',
    classification: 'Rémanent de supernova · Pulsar',
    spectrum: 'Synchrotron · H-α',
    note: 'Cage filamentaire 3D issue de la supernova de 1054, alimentée par un pulsar central à 30 Hz projetant deux jets relativistes.',
  },
  'm57-ring': {
    name: 'Nébuleuse de la Lyre',
    classification: 'Nébuleuse planétaire',
    spectrum: 'O-III · H-α · He-II',
    note: 'Tore creux 3D de gaz ionisé expulsé par une géante rouge en fin de vie et illuminé depuis son cœur par une naine blanche à 125 000 K.',
  },
  'sgr-a-star': {
    name: 'Sagittarius A*',
    classification: 'Trou noir supermassif',
    spectrum: 'Relativiste · 4,3M M☉',
    note: 'Trou noir de 4,3 millions de masses solaires au cœur de la Voie Lactée, courbant son disque d’accrétion en anneau d’Einstein.',
  },
  'm31-andromeda': {
    name: 'Galaxie d’Andromède',
    classification: 'Galaxie spirale barrée',
    spectrum: 'SA(s)b · ~1 000 Md d’étoiles',
    note: 'Grande galaxie spirale la plus proche de la Voie Lactée, inclinée à 77° avec un bulbe doré, des bandes de poussières sombres et des bras bleus.',
  },
  'm13-hercules': {
    name: 'Amas d’Hercule',
    classification: 'Amas globulaire',
    spectrum: 'Population II · Halo',
    note: 'Amas sphérique dense du halo galactique regroupant plus de 300 000 étoiles anciennes âgées de plus de 11 milliards d’années.',
  },
};

export const STARS_FR: Record<string, LocalizedTextOverlay> = {
  'sirius-a': {
    name: 'Sirius A',
    note: 'Étoile la plus brillante du ciel nocturne terrestre, accompagnée par la naine blanche dense Sirius B.',
  },
  betelgeuse: {
    name: 'Bételgeuse',
    note: 'Supergéante rouge expulsant de vastes enveloppes de poussières silicatées sur l’épaule d’Orion.',
  },
  rigel: {
    name: 'Rigel',
    note: 'Supergéante bleue rayonnant environ 120 000 fois la luminosité du Soleil.',
  },
  bellatrix: {
    name: 'Bellatrix',
    note: 'Géante bleue lumineuse formant l’épaule occidentale d’Orion.',
  },
  mintaka: {
    name: 'Mintaka',
    note: 'Étoile occidentale de la ceinture d’Orion, située presque exactement sur l’équateur céleste.',
  },
  alnilam: {
    name: 'Alnilam',
    note: 'Supergéante bleue centrale de la ceinture d’Orion, balayée par un vent stellaire de 2 000 km/s.',
  },
  alnitak: {
    name: 'Alnitak',
    note: 'Étoile orientale de la ceinture d’Orion illuminant les nébuleuses voisines de la Flamme et de la Tête de Cheval.',
  },
  saiph: {
    name: 'Saiph',
    note: 'Supergéante bleue chaude marquant le genou sud-est d’Orion.',
  },
  vega: {
    name: 'Véga',
    note: 'Étoile blanche à rotation rapide entourée d’un disque de débris poussiéreux en infrarouge.',
  },
  arcturus: {
    name: 'Arcturus',
    note: 'Ancienne géante orange du disque épais traversant presque perpendiculairement le plan galactique.',
  },
  polaris: {
    name: 'Étoile Polaire',
    note: 'Supergéante céphéide triple alignée à moins d’un degré du pôle nord céleste.',
  },
  deneb: {
    name: 'Deneb',
    note: 'Supergéante blanche lumineuse couronnant la queue du Cygne et le Triangle d’été.',
  },
  albireo: {
    name: 'Albiréo',
    note: 'Double étoile contrastée ambre et saphir formant le bec du Cygne.',
  },
  antares: {
    name: 'Antarès',
    note: 'Supergéante rouge écarlate au cœur du Scorpion, entourée d’une fine enveloppe de poussières.',
  },
  proxima: {
    name: 'Proxima du Centaure',
    note: 'Étoile connue la plus proche du Soleil, orbitée par l’exoplanète rocheuse tempérée Proxima b.',
  },
  aldebaran: {
    name: 'Aldébaran',
    note: 'Géante rouge orangé formant l’œil ardent du Taureau devant l’amas des Hyades.',
  },
  altair: {
    name: 'Altaïr',
    note: 'Étoile blanche à rotation ultra-rapide marquant le sommet méridional du Triangle d’été.',
  },
  spica: {
    name: 'Épi',
    note: 'Binaire bleue massive et rapprochée illuminant l’écliptique dans la Vierge.',
  },
  regulus: {
    name: 'Régulus',
    note: 'Système quadruple bleu-blanc tournant si vite qu’il s’aplatit sensiblement aux pôles.',
  },
};
