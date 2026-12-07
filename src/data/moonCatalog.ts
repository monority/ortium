import type { PlanetKey } from './solarCatalog';

export type MoonKey =
  | 'moon'
  | 'phobos'
  | 'deimos'
  | 'io'
  | 'europa'
  | 'ganymede'
  | 'callisto'
  | 'enceladus'
  | 'titan'
  | 'charon';

export interface MoonSpec {
  id: MoonKey;
  name: string;
  parent: PlanetKey;
  classification: string;
  radiusRatio: number;
  orbitRatio: number;
  inclinationDeg: number;
  orbitSpeed: number;
  spinSpeed: number;
  initialAngle: number;
  roughness: number;
  metalness: number;
  orbitalPeriod: string;
  diameterKm: string;
  surfaceTemp: string;
  hasAmberAtmo?: boolean;
  irregularSeed?: number;
  irregularHex?: number;
  summary: string;
}

export interface CometSpec {
  id: 'halley';
  name: string;
  designation: string;
  classification: string;
  semiMajorAxis: number;
  eccentricity: number;
  inclinationDeg: number;
  argPerihelionDeg: number;
  orbitalPeriod: string;
  perihelionAu: string;
  aphelionAu: string;
  nucleusKm: string;
  summary: string;
}

export const SOLAR_MOONS: MoonSpec[] = [
  {
    id: 'moon', name: 'Moon', parent: 'earth', classification: 'Rocky Moon',
    radiusRatio: 0.27, orbitRatio: 2.65, inclinationDeg: 5.1, orbitSpeed: 0.82, spinSpeed: 0.18,
    initialAngle: 0.4, roughness: 0.94, metalness: 0.02,
    orbitalPeriod: '27.3 days', diameterKm: '3,474 km', surfaceTemp: '-20 °C',
    summary: 'Earth’s only natural satellite. It always shows us the same face and glows copper-red during lunar eclipses.',
  },
  {
    id: 'phobos', name: 'Phobos', parent: 'mars', classification: 'Asteroid Moon',
    radiusRatio: 0.135, orbitRatio: 1.68, inclinationDeg: 1.8, orbitSpeed: 1.85, spinSpeed: 0.55,
    initialAngle: 0.9, roughness: 0.95, metalness: 0.04, irregularSeed: 1.3, irregularHex: 0x8d8279,
    orbitalPeriod: '7.7 hours', diameterKm: '22.5 km', surfaceTemp: '-40 °C',
    summary: 'A small, potato-shaped moon orbiting very close to Mars. It circles the planet three times a day.',
  },
  {
    id: 'deimos', name: 'Deimos', parent: 'mars', classification: 'Asteroid Moon',
    radiusRatio: 0.092, orbitRatio: 2.38, inclinationDeg: 3.1, orbitSpeed: 0.94, spinSpeed: 0.48,
    initialAngle: 3.7, roughness: 0.95, metalness: 0.04, irregularSeed: 4.7, irregularHex: 0x9b9085,
    orbitalPeriod: '30.3 hours', diameterKm: '12.4 km', surfaceTemp: '-40 °C',
    summary: 'The smaller and farther of Mars’s two moons — a dusty space rock with gravity so weak you could jump off it.',
  },
  {
    id: 'io', name: 'Io', parent: 'jupiter', classification: 'Volcanic Moon',
    radiusRatio: 0.088, orbitRatio: 1.56, inclinationDeg: 0.8, orbitSpeed: 1.38, spinSpeed: 0.25,
    initialAngle: 0.7, roughness: 0.86, metalness: 0.04,
    orbitalPeriod: '1.8 days', diameterKm: '3,643 km', surfaceTemp: '-143 °C',
    summary: 'The most volcanic world in the Solar System, covered in hundreds of active volcanoes powered by Jupiter’s pull.',
  },
  {
    id: 'europa', name: 'Europa', parent: 'jupiter', classification: 'Ocean Moon',
    radiusRatio: 0.078, orbitRatio: 1.98, inclinationDeg: 1.4, orbitSpeed: 0.96, spinSpeed: 0.24,
    initialAngle: 2.4, roughness: 0.32, metalness: 0.08,
    orbitalPeriod: '3.6 days', diameterKm: '3,122 km', surfaceTemp: '-160 °C',
    summary: 'A smooth, cracked shell of ice hiding a deep global saltwater ocean — one of the best places to search for life.',
  },
  {
    id: 'ganymede', name: 'Ganymede', parent: 'jupiter', classification: 'Giant Icy Moon',
    radiusRatio: 0.118, orbitRatio: 2.54, inclinationDeg: 2.0, orbitSpeed: 0.64, spinSpeed: 0.22,
    initialAngle: 4.1, roughness: 0.74, metalness: 0.04,
    orbitalPeriod: '7.2 days', diameterKm: '5,268 km', surfaceTemp: '-163 °C',
    summary: 'The largest moon in the Solar System — even bigger than Mercury — and the only moon with its own magnetic field.',
  },
  {
    id: 'callisto', name: 'Callisto', parent: 'jupiter', classification: 'Ancient Icy Moon',
    radiusRatio: 0.106, orbitRatio: 3.16, inclinationDeg: 2.5, orbitSpeed: 0.42, spinSpeed: 0.2,
    initialAngle: 5.5, roughness: 0.90, metalness: 0.03,
    orbitalPeriod: '16.7 days', diameterKm: '4,821 km', surfaceTemp: '-139 °C',
    summary: 'An ancient, heavily cratered world of rock and ice that has barely changed in four billion years.',
  },
  {
    id: 'enceladus', name: 'Enceladus', parent: 'saturn', classification: 'Geyser Ice Moon',
    radiusRatio: 0.068, orbitRatio: 2.74, inclinationDeg: 1.2, orbitSpeed: 1.12, spinSpeed: 0.26,
    initialAngle: 1.4, roughness: 0.26, metalness: 0.08,
    orbitalPeriod: '1.4 days', diameterKm: '504 km', surfaceTemp: '-198 °C',
    summary: 'A bright, snow-white ice moon spraying giant water geysers into space that feed one of Saturn’s rings.',
  },
  {
    id: 'titan', name: 'Titan', parent: 'saturn', classification: 'Hazy Giant Moon',
    radiusRatio: 0.128, orbitRatio: 3.55, inclinationDeg: 2.4, orbitSpeed: 0.48, spinSpeed: 0.18,
    initialAngle: 3.9, roughness: 0.78, metalness: 0.03, hasAmberAtmo: true,
    orbitalPeriod: '15.9 days', diameterKm: '5,150 km', surfaceTemp: '-179 °C',
    summary: 'Wrapped in thick golden haze, Titan is the only moon with a dense atmosphere and lakes of liquid methane on its surface.',
  },
  {
    id: 'charon', name: 'Charon', parent: 'pluto', classification: 'Partner Moon',
    radiusRatio: 0.51, orbitRatio: 2.75, inclinationDeg: 1.2, orbitSpeed: 0.76, spinSpeed: 0.76,
    initialAngle: 1.8, roughness: 0.88, metalness: 0.03,
    orbitalPeriod: '6.4 days', diameterKm: '1,212 km', surfaceTemp: '-220 °C',
    summary: 'Half as wide as Pluto itself. The two icy worlds orbit each other while always keeping the same faces turned together.',
  },
];

export const HALLEY_COMET: CometSpec = {
  id: 'halley',
  name: 'Halley’s Comet',
  designation: 'Periodic Comet (1P/Halley)',
  classification: 'Famous Comet',
  semiMajorAxis: 132,
  eccentricity: 0.62,
  inclinationDeg: 16.5,
  argPerihelionDeg: 38,
  orbitalPeriod: '75.3 years',
  perihelionAu: '88M km',
  aphelionAu: '5.2B km',
  nucleusKm: '15 × 8 km',
  summary: 'The most famous comet in history. Every 75 years, sunlight warms its icy core and lights up two glowing tails across the sky.',
};

export function getMoonsForPlanet(planetId: PlanetKey): MoonSpec[] {
  return SOLAR_MOONS.filter((m) => m.parent === planetId);
}
