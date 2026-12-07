import type { PlanetKey } from './solarCatalog';

export type SpacecraftKey = 'iss' | 'jwst' | 'voyager-1';

export interface SpacecraftSpec {
  id: SpacecraftKey;
  name: string;
  designation: string;
  classification: string;
  agency: string;
  launchYear: string;
  orbitLabel: string;
  distanceLabel: string;
  velocityLabel: string;
  spanMeters: string;
  diameterKm: number;
  parentPlanet?: PlanetKey;
  focusDistance: number;
  summary: string;
}

export const SPACECRAFT_CATALOG: SpacecraftSpec[] = [
  {
    id: 'iss',
    name: 'ISS',
    designation: 'International Space Station',
    classification: 'Orbital Research Laboratory',
    agency: 'NASA · ESA · JAXA · CSA · Roscosmos',
    launchYear: '1998',
    orbitLabel: 'Low Earth Orbit · 408 km',
    distanceLabel: '1.00 AU (Earth LEO)',
    velocityLabel: '7.66 km/s',
    spanMeters: '109 m truss span',
    diameterKm: 0.109,
    parentPlanet: 'earth',
    focusDistance: 2.5,
    summary: 'Modular pressurized habitat and solar truss completing 15.5 orbits around Earth every day.',
  },
  {
    id: 'jwst',
    name: 'JWST',
    designation: 'James Webb Space Telescope',
    classification: 'Infrared Space Observatory',
    agency: 'NASA · ESA · CSA',
    launchYear: '2021',
    orbitLabel: 'Sun–Earth L2 Halo',
    distanceLabel: '1.01 AU (+1.5M km)',
    velocityLabel: '0.25 km/s (L2 halo)',
    spanMeters: '21.2 m sunshield',
    diameterKm: 0.0212,
    parentPlanet: 'earth',
    focusDistance: 2.7,
    summary: '6.5-meter gold-coated beryllium segmented mirror shielded by five Kapton thermal layers at L2.',
  },
  {
    id: 'voyager-1',
    name: 'Voyager 1',
    designation: 'Interstellar Space Probe',
    classification: 'Deep-Space Explorer',
    agency: 'NASA · JPL',
    launchYear: '1977',
    orbitLabel: 'Interstellar Trajectory',
    distanceLabel: '166+ AU (Heliopause)',
    velocityLabel: '17.0 km/s',
    spanMeters: '13 m magnetometer boom',
    diameterKm: 0.013,
    focusDistance: 2.9,
    summary: 'Farthest human-made object from Earth, carrying the Golden Record beyond the heliopause.',
  },
];
