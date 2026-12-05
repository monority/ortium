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
  name: 'Sol',
  classification: 'G2V Main-Sequence Star',
  radius: 16,
  distanceAu: '0.00 AU',
  surfaceTemp: '5,778 K',
  summary: 'Convective yellow dwarf anchoring 99.86% of the Solar System mass.',
};

export const SOLAR_PLANETS: PlanetSpec[] = [
  {
    id: 'mercury', name: 'Mercury', classification: 'Terrestrial',
    orbitRadius: 34, eccentricity: 0.205, perihelionDeg: 77, radius: 2.1,
    orbitSpeed: 0.42, rotationSpeed: 0.14, axialTiltDeg: 0.03, initialAngle: 0.6,
    distanceAu: '0.39 AU', dayLength: '58.6 d', surfaceTemp: '167 °C', moons: 0,
    baseHex: '#8C8881', bumpScale: 0.16,
    summary: 'Heavily cratered iron-core inner world with extreme diurnal thermal swings.',
  },
  {
    id: 'venus', name: 'Venus', classification: 'Terrestrial',
    orbitRadius: 48, eccentricity: 0.007, perihelionDeg: 131, radius: 3.3,
    orbitSpeed: 0.31, rotationSpeed: -0.06, axialTiltDeg: 177.4, initialAngle: 2.1,
    distanceAu: '0.72 AU', dayLength: '243 d (retro)', surfaceTemp: '464 °C', moons: 0,
    baseHex: '#D9BC84', bumpScale: 0.03, atmosphereHex: '#E9C58B', atmosphereIntensity: 0.72,
    summary: 'Super-rotating sulfuric cloud deck trapping a runaway greenhouse atmosphere.',
  },
  {
    id: 'earth', name: 'Earth', classification: 'Terrestrial',
    orbitRadius: 66, eccentricity: 0.017, perihelionDeg: 103, radius: 3.8,
    orbitSpeed: 0.24, rotationSpeed: 0.48, axialTiltDeg: 23.44, initialAngle: 3.8,
    distanceAu: '1.00 AU', dayLength: '23.9 h', surfaceTemp: '15 °C', moons: 1,
    baseHex: '#33649E', bumpScale: 0.09, atmosphereHex: '#63AEFF', atmosphereIntensity: 0.95,
    auroraColors: ['#3EF4A8', '#7B6BFF'], hasClouds: true,
    summary: 'Oceanic silicate world shielded by a nitrogen-oxygen Rayleigh scattering limb and polar auroras.',
  },
  {
    id: 'mars', name: 'Mars', classification: 'Terrestrial',
    orbitRadius: 85, eccentricity: 0.093, perihelionDeg: 336, radius: 2.6,
    orbitSpeed: 0.18, rotationSpeed: 0.45, axialTiltDeg: 25.19, initialAngle: 5.2,
    distanceAu: '1.52 AU', dayLength: '24.6 h', surfaceTemp: '-65 °C', moons: 2,
    baseHex: '#BA6542', bumpScale: 0.17, atmosphereHex: '#E09268', atmosphereIntensity: 0.42,
    summary: 'Iron-oxide desert world with polar CO2 ice caps and ancient canyon networks.',
  },
  {
    id: 'jupiter', name: 'Jupiter', classification: 'Gas Giant',
    orbitRadius: 122, eccentricity: 0.049, perihelionDeg: 14, radius: 8.8,
    orbitSpeed: 0.11, rotationSpeed: 0.95, axialTiltDeg: 3.13, initialAngle: 1.15,
    distanceAu: '5.20 AU', dayLength: '9.9 h', surfaceTemp: '-110 °C', moons: 95,
    baseHex: '#C9A57C', bumpScale: 0.02, atmosphereHex: '#E6C39B', atmosphereIntensity: 0.45,
    auroraColors: ['#5BB8FF', '#9D6BFF'],
    summary: 'Banded hydrogen-helium giant sculpted by zonal jets and intense ultraviolet polar auroras.',
  },
  {
    id: 'saturn', name: 'Saturn', classification: 'Gas Giant',
    orbitRadius: 168, eccentricity: 0.056, perihelionDeg: 92, radius: 7.4,
    orbitSpeed: 0.08, rotationSpeed: 0.86, axialTiltDeg: 26.73, initialAngle: 4.35,
    distanceAu: '9.58 AU', dayLength: '10.7 h', surfaceTemp: '-140 °C', moons: 146,
    baseHex: '#D8C496', bumpScale: 0.015, atmosphereHex: '#EED6A3', atmosphereIntensity: 0.48,
    auroraColors: ['#6FE3FF', '#B278FF'], hasRings: true, ringInnerRatio: 1.32, ringOuterRatio: 2.48,
    summary: 'Pale gold giant framed by crystalline water-ice rings split by the Cassini Division.',
  },
  {
    id: 'uranus', name: 'Uranus', classification: 'Ice Giant',
    orbitRadius: 214, eccentricity: 0.046, perihelionDeg: 171, radius: 5.1,
    orbitSpeed: 0.058, rotationSpeed: -0.62, axialTiltDeg: 97.77, initialAngle: 2.85,
    distanceAu: '19.2 AU', dayLength: '17.2 h', surfaceTemp: '-195 °C', moons: 28,
    baseHex: '#88CDD6', bumpScale: 0.01, atmosphereHex: '#92E5EB', atmosphereIntensity: 0.65,
    hasRings: true, ringInnerRatio: 1.45, ringOuterRatio: 1.72,
    summary: 'Methane-cyan ice giant rolling nearly sideways along its orbital plane.',
  },
  {
    id: 'neptune', name: 'Neptune', classification: 'Ice Giant',
    orbitRadius: 256, eccentricity: 0.009, perihelionDeg: 44, radius: 4.9,
    orbitSpeed: 0.044, rotationSpeed: 0.66, axialTiltDeg: 28.32, initialAngle: 0.3,
    distanceAu: '30.1 AU', dayLength: '16.1 h', surfaceTemp: '-200 °C', moons: 16,
    baseHex: '#426AC4', bumpScale: 0.02, atmosphereHex: '#598BFF', atmosphereIntensity: 0.78,
    summary: 'Deep azure ice giant swept by supersonic winds exceeding 2,100 km/h.',
  },
  {
    id: 'pluto', name: 'Pluto', classification: 'Dwarf Planet',
    orbitRadius: 304, eccentricity: 0.215, perihelionDeg: 224, orbitInclinationDeg: 8.4, radius: 1.85,
    orbitSpeed: 0.031, rotationSpeed: -0.18, axialTiltDeg: 122.53, initialAngle: 3.45,
    distanceAu: '39.5 AU', dayLength: '6.39 d (retro)', surfaceTemp: '-229 °C', moons: 5,
    baseHex: '#C7B099', bumpScale: 0.09, atmosphereHex: '#A7C5E8', atmosphereIntensity: 0.32,
    summary: 'Kuiper Belt dwarf planet bearing the bright nitrogen-ice heart Tombaugh Regio, paired with Charon.',
  },
];
