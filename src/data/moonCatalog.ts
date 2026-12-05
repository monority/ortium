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
    id: 'moon', name: 'Moon', parent: 'earth', classification: 'Terrestrial Satellite',
    radiusRatio: 0.27, orbitRatio: 2.65, inclinationDeg: 5.1, orbitSpeed: 0.82, spinSpeed: 0.18,
    initialAngle: 0.4, roughness: 0.94, metalness: 0.02,
    orbitalPeriod: '27.3 d', diameterKm: '3,474 km', surfaceTemp: '-20 °C',
    summary: 'Tidally locked silicate satellite with basaltic maria; passes through Earth’s copper umbra during eclipses.',
  },
  {
    id: 'phobos', name: 'Phobos', parent: 'mars', classification: 'Captured Asteroid Moon',
    radiusRatio: 0.135, orbitRatio: 1.68, inclinationDeg: 1.8, orbitSpeed: 1.85, spinSpeed: 0.55,
    initialAngle: 0.9, roughness: 0.95, metalness: 0.04, irregularSeed: 1.3, irregularHex: 0x8d8279,
    orbitalPeriod: '7.7 h', diameterKm: '22.5 km', surfaceTemp: '-40 °C',
    summary: 'Low-orbit carbonaceous moon scarred by the giant Stickney crater, spiraling slowly toward Mars.',
  },
  {
    id: 'deimos', name: 'Deimos', parent: 'mars', classification: 'Captured Asteroid Moon',
    radiusRatio: 0.092, orbitRatio: 2.38, inclinationDeg: 3.1, orbitSpeed: 0.94, spinSpeed: 0.48,
    initialAngle: 3.7, roughness: 0.95, metalness: 0.04, irregularSeed: 4.7, irregularHex: 0x9b9085,
    orbitalPeriod: '30.3 h', diameterKm: '12.4 km', surfaceTemp: '-40 °C',
    summary: 'Small regolith-draped outer Martian moon with subdued craters and ultra-low escape velocity.',
  },
  {
    id: 'io', name: 'Io', parent: 'jupiter', classification: 'Galilean Volcanic Moon',
    radiusRatio: 0.088, orbitRatio: 1.56, inclinationDeg: 0.8, orbitSpeed: 1.38, spinSpeed: 0.25,
    initialAngle: 0.7, roughness: 0.86, metalness: 0.04,
    orbitalPeriod: '1.77 d', diameterKm: '3,643 km', surfaceTemp: '-143 °C',
    summary: 'Most volcanically active body in the Solar System, flexed by Jupiter’s intense tidal resonance.',
  },
  {
    id: 'europa', name: 'Europa', parent: 'jupiter', classification: 'Galilean Ocean Moon',
    radiusRatio: 0.078, orbitRatio: 1.98, inclinationDeg: 1.4, orbitSpeed: 0.96, spinSpeed: 0.24,
    initialAngle: 2.4, roughness: 0.32, metalness: 0.08,
    orbitalPeriod: '3.55 d', diameterKm: '3,122 km', surfaceTemp: '-160 °C',
    summary: 'Fractured water-ice shell crisscrossed by reddish lineae hiding a global subsurface saltwater ocean.',
  },
  {
    id: 'ganymede', name: 'Ganymede', parent: 'jupiter', classification: 'Galilean Ice-Rock Moon',
    radiusRatio: 0.118, orbitRatio: 2.54, inclinationDeg: 2.0, orbitSpeed: 0.64, spinSpeed: 0.22,
    initialAngle: 4.1, roughness: 0.74, metalness: 0.04,
    orbitalPeriod: '7.15 d', diameterKm: '5,268 km', surfaceTemp: '-163 °C',
    summary: 'Largest moon in the Solar System — bigger than Mercury — and the only moon with its own magnetosphere.',
  },
  {
    id: 'callisto', name: 'Callisto', parent: 'jupiter', classification: 'Galilean Outer Moon',
    radiusRatio: 0.106, orbitRatio: 3.16, inclinationDeg: 2.5, orbitSpeed: 0.42, spinSpeed: 0.2,
    initialAngle: 5.5, roughness: 0.90, metalness: 0.03,
    orbitalPeriod: '16.7 d', diameterKm: '4,821 km', surfaceTemp: '-139 °C',
    summary: 'Ancient, heavily cratered icy crust preserving four billion years of outer-system impact history.',
  },
  {
    id: 'enceladus', name: 'Enceladus', parent: 'saturn', classification: 'Cryovolcanic Moon',
    radiusRatio: 0.068, orbitRatio: 2.74, inclinationDeg: 1.2, orbitSpeed: 1.12, spinSpeed: 0.26,
    initialAngle: 1.4, roughness: 0.26, metalness: 0.08,
    orbitalPeriod: '1.37 d', diameterKm: '504 km', surfaceTemp: '-198 °C',
    summary: 'Mirror-bright ice world venting water-ice geysers from south-polar tiger stripes that feed Saturn’s E ring.',
  },
  {
    id: 'titan', name: 'Titan', parent: 'saturn', classification: 'Atmospheric Ice Moon',
    radiusRatio: 0.128, orbitRatio: 3.55, inclinationDeg: 2.4, orbitSpeed: 0.48, spinSpeed: 0.18,
    initialAngle: 3.9, roughness: 0.78, metalness: 0.03, hasAmberAtmo: true,
    orbitalPeriod: '15.9 d', diameterKm: '5,150 km', surfaceTemp: '-179 °C',
    summary: 'Shrouded in dense golden nitrogen-methane haze with liquid hydrocarbon seas and dunes beneath.',
  },
  {
    id: 'charon', name: 'Charon', parent: 'pluto', classification: 'Binary Dwarf Companion',
    radiusRatio: 0.51, orbitRatio: 2.75, inclinationDeg: 1.2, orbitSpeed: 0.76, spinSpeed: 0.76,
    initialAngle: 1.8, roughness: 0.88, metalness: 0.03,
    orbitalPeriod: '6.39 d', diameterKm: '1,212 km', surfaceTemp: '-220 °C',
    summary: 'Half Pluto’s diameter and mutually tidally locked, crowned by the reddish tholin polar cap Mordor Macula.',
  },
];

export const HALLEY_COMET: CometSpec = {
  id: 'halley',
  name: '1P/Halley',
  designation: 'Periodic Comet',
  classification: 'Halley-Type Comet',
  semiMajorAxis: 132,
  eccentricity: 0.62,
  inclinationDeg: 16.5,
  argPerihelionDeg: 38,
  orbitalPeriod: '75.3 yr',
  perihelionAu: '0.59 AU',
  aphelionAu: '35.1 AU',
  nucleusKm: '15 × 8 km',
  summary: 'Iconic short-period comet whose icy nucleus outgasses a glowing coma, curved golden dust tail, and anti-solar cyan ion stream.',
};

export function getMoonsForPlanet(planetId: PlanetKey): MoonSpec[] {
  return SOLAR_MOONS.filter((m) => m.parent === planetId);
}
