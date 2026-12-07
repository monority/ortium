export type PlanetKey =
  | 'mercury'
  | 'venus'
  | 'earth'
  | 'mars'
  | 'jupiter'
  | 'saturn'
  | 'uranus'
  | 'neptune'
  | 'pluto';

export interface PlanetSpec {
  id: PlanetKey;
  name: string;
  classification: string;
  orbitRadius: number;
  eccentricity: number;
  perihelionDeg: number;
  orbitInclinationDeg?: number;
  radius: number;
  orbitSpeed: number;
  rotationSpeed: number;
  axialTiltDeg: number;
  initialAngle: number;
  distanceAu: string;
  dayLength: string;
  surfaceTemp: string;
  moons: number;
  baseHex: string;
  bumpScale: number;
  atmosphereHex?: string;
  atmosphereIntensity?: number;
  auroraColors?: [string, string];
  hasClouds?: boolean;
  hasRings?: boolean;
  ringInnerRatio?: number;
  ringOuterRatio?: number;
  summary: string;
}

export const SOL_BODY = {
  id: 'sol',
  name: 'Sun',
  classification: 'Yellow Star',
  radius: 16,
  distanceAu: 'Center',
  surfaceTemp: '5,500 °C',
  summary: 'Our home star. It holds 99.86% of the Solar System’s mass and gives light and warmth to every planet.',
};

export const SOLAR_PLANETS: PlanetSpec[] = [
  {
    id: 'mercury', name: 'Mercury', classification: 'Rocky Planet',
    orbitRadius: 34, eccentricity: 0.205, perihelionDeg: 77, radius: 2.1,
    orbitSpeed: 0.42, rotationSpeed: 0.14, axialTiltDeg: 0.03, initialAngle: 0.6,
    distanceAu: '58M km', dayLength: '59 days', surfaceTemp: '167 °C', moons: 0,
    baseHex: '#8C8881', bumpScale: 0.16,
    summary: 'The smallest planet and closest to the Sun. Covered in craters, with scorching days and freezing nights.',
  },
  {
    id: 'venus', name: 'Venus', classification: 'Rocky Planet',
    orbitRadius: 48, eccentricity: 0.007, perihelionDeg: 131, radius: 3.3,
    orbitSpeed: 0.31, rotationSpeed: -0.06, axialTiltDeg: 177.4, initialAngle: 2.1,
    distanceAu: '108M km', dayLength: '243 days (reverse)', surfaceTemp: '464 °C', moons: 0,
    baseHex: '#D9BC84', bumpScale: 0.03, atmosphereHex: '#E9C58B', atmosphereIntensity: 0.72,
    summary: 'The hottest planet in the Solar System. Thick clouds trap heat like a giant greenhouse, and it spins backward.',
  },
  {
    id: 'earth', name: 'Earth', classification: 'Ocean World',
    orbitRadius: 66, eccentricity: 0.017, perihelionDeg: 103, radius: 3.8,
    orbitSpeed: 0.24, rotationSpeed: 0.48, axialTiltDeg: 23.44, initialAngle: 3.8,
    distanceAu: '150M km', dayLength: '24 hours', surfaceTemp: '15 °C', moons: 1,
    baseHex: '#33649E', bumpScale: 0.09, atmosphereHex: '#63AEFF', atmosphereIntensity: 0.95,
    auroraColors: ['#3EF4A8', '#7B6BFF'], hasClouds: true,
    summary: 'Our home planet — the only known world with liquid oceans, breathable air, glowing polar auroras, and life.',
  },
  {
    id: 'mars', name: 'Mars', classification: 'Rocky Planet',
    orbitRadius: 85, eccentricity: 0.093, perihelionDeg: 336, radius: 2.6,
    orbitSpeed: 0.18, rotationSpeed: 0.45, axialTiltDeg: 25.19, initialAngle: 5.2,
    distanceAu: '228M km', dayLength: '24.6 hours', surfaceTemp: '-65 °C', moons: 2,
    baseHex: '#BA6542', bumpScale: 0.17, atmosphereHex: '#E09268', atmosphereIntensity: 0.42,
    summary: 'The Red Planet — a cold rusty desert home to the tallest volcano in the Solar System and giant dry river canyons.',
  },
  {
    id: 'jupiter', name: 'Jupiter', classification: 'Gas Giant',
    orbitRadius: 122, eccentricity: 0.049, perihelionDeg: 14, radius: 8.8,
    orbitSpeed: 0.11, rotationSpeed: 0.95, axialTiltDeg: 3.13, initialAngle: 1.15,
    distanceAu: '778M km', dayLength: '9.9 hours', surfaceTemp: '-110 °C', moons: 95,
    baseHex: '#C9A57C', bumpScale: 0.02, atmosphereHex: '#E6C39B', atmosphereIntensity: 0.45,
    auroraColors: ['#5BB8FF', '#9D6BFF'],
    summary: 'The largest planet by far — a swirling ball of gas famous for its colorful cloud bands and the Great Red Spot storm.',
  },
  {
    id: 'saturn', name: 'Saturn', classification: 'Gas Giant',
    orbitRadius: 168, eccentricity: 0.056, perihelionDeg: 92, radius: 7.4,
    orbitSpeed: 0.08, rotationSpeed: 0.86, axialTiltDeg: 26.73, initialAngle: 4.35,
    distanceAu: '1.4B km', dayLength: '10.7 hours', surfaceTemp: '-140 °C', moons: 146,
    baseHex: '#D8C496', bumpScale: 0.015, atmosphereHex: '#EED6A3', atmosphereIntensity: 0.48,
    auroraColors: ['#6FE3FF', '#B278FF'], hasRings: true, ringInnerRatio: 1.32, ringOuterRatio: 2.48,
    summary: 'A golden gas giant circled by dazzling rings made of billions of chunks of ice and rock, plus over 140 moons.',
  },
  {
    id: 'uranus', name: 'Uranus', classification: 'Ice Giant',
    orbitRadius: 214, eccentricity: 0.046, perihelionDeg: 171, radius: 5.1,
    orbitSpeed: 0.058, rotationSpeed: -0.62, axialTiltDeg: 97.77, initialAngle: 2.85,
    distanceAu: '2.9B km', dayLength: '17.2 hours', surfaceTemp: '-195 °C', moons: 28,
    baseHex: '#88CDD6', bumpScale: 0.01, atmosphereHex: '#92E5EB', atmosphereIntensity: 0.65,
    hasRings: true, ringInnerRatio: 1.45, ringOuterRatio: 1.72,
    summary: 'A pale blue ice giant tilted almost completely on its side, rolling around the Sun like a giant marble.',
  },
  {
    id: 'neptune', name: 'Neptune', classification: 'Ice Giant',
    orbitRadius: 256, eccentricity: 0.009, perihelionDeg: 44, radius: 4.9,
    orbitSpeed: 0.044, rotationSpeed: 0.66, axialTiltDeg: 28.32, initialAngle: 0.3,
    distanceAu: '4.5B km', dayLength: '16.1 hours', surfaceTemp: '-200 °C', moons: 16,
    baseHex: '#426AC4', bumpScale: 0.02, atmosphereHex: '#598BFF', atmosphereIntensity: 0.78,
    summary: 'The farthest major planet — a dark blue, freezing world swept by the fastest winds in the Solar System, over 2,100 km/h.',
  },
  {
    id: 'pluto', name: 'Pluto', classification: 'Dwarf Planet',
    orbitRadius: 304, eccentricity: 0.215, perihelionDeg: 224, orbitInclinationDeg: 8.4, radius: 1.85,
    orbitSpeed: 0.031, rotationSpeed: -0.18, axialTiltDeg: 122.53, initialAngle: 3.45,
    distanceAu: '5.9B km', dayLength: '6.4 days (reverse)', surfaceTemp: '-229 °C', moons: 5,
    baseHex: '#C7B099', bumpScale: 0.09, atmosphereHex: '#A7C5E8', atmosphereIntensity: 0.32,
    summary: 'A tiny icy world at the edge of the Solar System, famous for its bright heart-shaped glacier and large moon Charon.',
  },
];
