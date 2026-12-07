import type { MoonKey, PlanetKey, SpacecraftKey } from '../data/celestialCatalog';
import type { LocalizedTextOverlay } from './types';

export const SOL_FR: LocalizedTextOverlay = {
  name: 'Soleil',
  classification: 'Étoile naine jaune G2V',
  summary: 'Étoile centrale de la séquence principale concentrant 99,86 % de la masse du Système Solaire et rayonnant le vent solaire à travers l’héliosphère.',
};

export const PLANETS_FR: Record<PlanetKey, LocalizedTextOverlay> = {
  mercury: {
    name: 'Mercure',
    classification: 'Planète tellurique',
    summary: 'Monde le plus proche du Soleil et le plus cratérisé, dépourvu d’atmosphère significative et marqué par des écarts thermiques extrêmes.',
  },
  venus: {
    name: 'Vénus',
    classification: 'Planète tellurique',
    summary: 'Enveloppée d’épais nuages d’acide sulfurique à rotation rétrograde et soumise à un effet de serre planétaire intense.',
  },
  earth: {
    name: 'Terre',
    classification: 'Monde océanique',
    summary: 'Planète tellurique tempérée abritant des océans liquides, une tectonique active, des aurores polaires et une biosphère riche en oxygène.',
  },
  mars: {
    name: 'Mars',
    classification: 'Planète tellurique',
    summary: 'Désert froid riche en oxyde de fer abritant Olympus Mons, le canyon Valles Marineris et d’anciennes vallées fluviales asséchées.',
  },
  jupiter: {
    name: 'Jupiter',
    classification: 'Géante gazeuse',
    summary: 'Planète la plus massive du Système Solaire, rayée de bandes nuageuses d’ammoniac, couronnée d’aurores polaires et balafrée par la Grande Tache Rouge.',
  },
  saturn: {
    name: 'Saturne',
    classification: 'Géante gazeuse',
    summary: 'Géante à anneaux ceinte d’un vaste système de particules de glace d’eau divisé par la division de Cassini.',
  },
  uranus: {
    name: 'Uranus',
    classification: 'Géante de glaces',
    summary: 'Monde cyan riche en méthane basculé à 98° sur son orbite, roulant littéralement autour du Soleil sur son flanc.',
  },
  neptune: {
    name: 'Neptune',
    classification: 'Géante de glaces',
    summary: 'Planète majeure la plus lointaine, balayée par des vents supersoniques dépassant 2 100 km/h dans une atmosphère bleu cobalt.',
  },
  pluto: {
    name: 'Pluton',
    classification: 'Planète naine · Kuiper',
    summary: 'Monde glacé binaire aux confins de la ceinture de Kuiper, marqué par le glacier d’azote en cœur de Tombaugh Regio et son compagnon Charon.',
  },
};

export const MOONS_FR: Record<MoonKey, LocalizedTextOverlay> = {
  moon: {
    name: 'Lune',
    classification: 'Satellite tellurique',
    summary: 'Satellite silicaté en rotation synchrone couvert de mers basaltiques ; traverse l’ombre cuivrée de la Terre lors des éclipses.',
  },
  phobos: {
    name: 'Phobos',
    classification: 'Lune astéroïdale capturée',
    summary: 'Satellite carboné en orbite très basse marqué par l’immense cratère Stickney, se rapprochant lentement de Mars.',
  },
  deimos: {
    name: 'Déimos',
    classification: 'Lune astéroïdale capturée',
    summary: 'Petite lune martienne externe recouverte de régolithe fin aux cratères adoucis et à très faible vitesse de libération.',
  },
  io: {
    name: 'Io',
    classification: 'Lune volcanique galiléenne',
    summary: 'Astre le plus volcanique du Système Solaire, constamment malaxé par la puissante résonance de marée de Jupiter.',
  },
  europa: {
    name: 'Europe',
    classification: 'Lune océanique galiléenne',
    summary: 'Croûte de glace d’eau fracturée de stries rougeâtres dissimulant un vaste océan global d’eau salée liquide.',
  },
  ganymede: {
    name: 'Ganymède',
    classification: 'Lune glacée galiléenne',
    summary: 'Plus grande lune du Système Solaire — plus vaste que Mercure — et la seule dotée de sa propre magnétosphère.',
  },
  callisto: {
    name: 'Callisto',
    classification: 'Lune externe galiléenne',
    summary: 'Croûte glacée ancienne et criblée de cratères préservant quatre milliards d’années d’impacts cosmiques.',
  },
  enceladus: {
    name: 'Encelade',
    classification: 'Lune cryovolcanique',
    summary: 'Monde glacé éblouissant projetant des geysers d’eau glacée depuis son pôle sud qui alimentent l’anneau E de Saturne.',
  },
  titan: {
    name: 'Titan',
    classification: 'Lune atmosphérique',
    summary: 'Enveloppé d’une brume dorée d’azote et de méthane recouvrant des mers d’hydrocarbures liquides et des dunes glacées.',
  },
  charon: {
    name: 'Charon',
    classification: 'Compagnon nain binaire',
    summary: 'Moitié du diamètre de Pluton et en rotation doublement synchrone, couronné par la calotte polaire rougeâtre Mordor Macula.',
  },
};

export const HALLEY_FR: LocalizedTextOverlay = {
  name: '1P/Halley',
  designation: 'Comète périodique',
  classification: 'Comète de type Halley',
  summary: 'Comète périodique emblématique dont le noyau glacé dégaze une chevelure lumineuse, une queue de poussières dorée et un jet ionique anti-solaire cyan.',
};

export const SPACECRAFT_FR: Record<SpacecraftKey, LocalizedTextOverlay> = {
  iss: {
    name: 'ISS',
    designation: 'Station Spatiale Internationale',
    classification: 'Laboratoire orbital habité',
    orbitLabel: 'Orbite basse terrestre · 408 km',
    spanMeters: '109 m d’envergure',
    summary: 'Station modulaire pressurisée et poutre solaire bouclant 15,5 révolutions autour de la Terre chaque jour.',
  },
  jwst: {
    name: 'JWST',
    designation: 'Télescope Spatial James Webb',
    classification: 'Observatoire spatial infrarouge',
    orbitLabel: 'Orbite de halo Soleil–Terre L2',
    spanMeters: 'Pare-soleil de 21,2 m',
    summary: 'Miroir segmenté en béryllium doré de 6,5 mètres protégé du Soleil par cinq membranes thermiques en Kapton au point L2.',
  },
  'voyager-1': {
    name: 'Voyager 1',
    designation: 'Sonde spatiale interstellaire',
    classification: 'Explorateur lointain',
    orbitLabel: 'Trajectoire interstellaire',
    spanMeters: 'Mât magnétomètre de 13 m',
    summary: 'Objet humain le plus éloigné de la Terre, emportant le Disque d’Or au-delà de l’héliopause.',
  },
};
