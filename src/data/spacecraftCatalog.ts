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
    classification: 'Space Station',
    agency: 'NASA · ESA · JAXA · CSA · Roscosmos',
    launchYear: '1998',
    orbitLabel: '408 km above Earth',
    distanceLabel: '408 km altitude',
    velocityLabel: '27,600 km/h',
    spanMeters: '109 m wide',
    diameterKm: 0.109,
    parentPlanet: 'earth',
    focusDistance: 2.5,
    summary: 'An orbiting home and science lab for astronauts, circling Earth more than 15 times every single day.',
  },
  {
    id: 'jwst',
    name: 'JWST',
    designation: 'James Webb Space Telescope',
    classification: 'Space Telescope',
    agency: 'NASA · ESA · CSA',
    launchYear: '2021',
    orbitLabel: '1.5M km beyond Earth',
    distanceLabel: '1.5M km from Earth',
    velocityLabel: '900 km/h',
    spanMeters: '21 m sunshield',
    diameterKm: 0.0212,
    parentPlanet: 'earth',
    focusDistance: 2.7,
    summary: 'The most powerful space telescope ever built. Its giant gold mirror looks back in time at the universe’s first galaxies.',
  },
  {
    id: 'voyager-1',
    name: 'Voyager 1',
    designation: 'Interstellar Space Probe',
    classification: 'Deep-Space Probe',
    agency: 'NASA · JPL',
    launchYear: '1977',
    orbitLabel: 'Interstellar Space',
    distanceLabel: '24B+ km from Earth',
    velocityLabel: '61,200 km/h',
    spanMeters: '13 m boom',
    diameterKm: 0.013,
    focusDistance: 2.9,
    summary: 'The farthest human-made object from Earth, cruising between the stars with a Golden Record of Earth’s sounds and music.',
  },
];
