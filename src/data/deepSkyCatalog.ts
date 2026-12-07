import { raDecToCartesian } from '../astronomy/j2000Projection';
import type { SpectralKey } from './spectralCatalog';
export { CONSTELLATION_GROUPS, type ConstellationGroup } from './constellationGroups';

export type DeepSkyKind =
  | 'nebula'
  | 'cluster'
  | 'pulsar-remnant'
  | 'planetary-nebula'
  | 'globular'
  | 'black-hole'
  | 'galaxy';

export const DSO_SPECTRAL_KEY: Record<DeepSkyKind, SpectralKey> = {
  nebula: 'M',
  cluster: 'O',
  'pulsar-remnant': 'A',
  'planetary-nebula': 'O',
  globular: 'G',
  'black-hole': 'K',
  galaxy: 'G',
};

export interface DeepSkyObject {
  id: string;
  messier: string;
  name: string;
  kind: DeepSkyKind;
  classification: string;
  spectrum: string;
  constellation: string;
  magnitude: number;
  distanceLy: string;
  apparentSize: string;
  raHours: number;
  decDeg: number;
  position: [number, number, number];
  visualRadius: number;
  cameraDistance: number;
  note: string;
}

export const DEEP_SKY_OBJECTS: DeepSkyObject[] = [
  {
    id: 'm42-orion',
    messier: 'M42',
    name: 'Orion Nebula',
    kind: 'nebula',
    classification: 'Diffuse Emission Nebula',
    spectrum: 'H-α · O-III · Dust',
    constellation: 'Orion',
    magnitude: 4.0,
    distanceLy: '1,344 ly',
    apparentSize: '85 × 60 arcmin',
    raHours: 5.588,
    decDeg: -5.39,
    position: raDecToCartesian(5.588, -5.39, 142),
    visualRadius: 11.5,
    cameraDistance: 24,
    note: 'Volumetric stellar nursery sculpted around the Trapezium cluster, with dark molecular dust pillars silhouetted against glowing H-α and O-III gas.',
  },
  {
    id: 'm45-pleiades',
    messier: 'M45',
    name: 'The Pleiades',
    kind: 'cluster',
    classification: 'Open Star Cluster',
    spectrum: 'Reflection · B-Type',
    constellation: 'Taurus',
    magnitude: 1.6,
    distanceLy: '444 ly',
    apparentSize: '110 arcmin',
    raHours: 3.790,
    decDeg: 24.12,
    position: raDecToCartesian(3.790, 24.12, 128),
    visualRadius: 11.0,
    cameraDistance: 24,
    note: 'Seven luminous B-type sister stars drifting through combed, silky filaments of sapphire-blue interstellar reflection dust.',
  },
  {
    id: 'm1-crab',
    messier: 'M1',
    name: 'Crab Nebula',
    kind: 'pulsar-remnant',
    classification: 'Supernova Remnant · Pulsar',
    spectrum: 'Synchrotron · H-α',
    constellation: 'Taurus',
    magnitude: 8.4,
    distanceLy: '6,500 ly',
    apparentSize: '7 × 5 arcmin',
    raHours: 5.575,
    decDeg: 22.01,
    position: raDecToCartesian(5.575, 22.01, 152),
    visualRadius: 10.5,
    cameraDistance: 23,
    note: 'Expanding 3D filamentary web from SN 1054 energized by a 30 Hz central neutron pulsar emitting twin relativistic jets.',
  },
  {
    id: 'm57-ring',
    messier: 'M57',
    name: 'Ring Nebula',
    kind: 'planetary-nebula',
    classification: 'Planetary Nebula',
    spectrum: 'O-III · H-α · He-II',
    constellation: 'Lyra',
    magnitude: 8.8,
    distanceLy: '2,567 ly',
    apparentSize: '3.8 × 2.5 arcmin',
    raHours: 18.893,
    decDeg: 33.03,
    position: raDecToCartesian(18.893, 33.03, 150),
    visualRadius: 9.8,
    cameraDistance: 21,
    note: 'Hollow 3D ionized gas torus and bipolar halo shed by a dying red giant, lit from within by a 125,000 K white dwarf.',
  },
  {
    id: 'sgr-a-star',
    messier: 'Sgr A*',
    name: 'Sagittarius A*',
    kind: 'black-hole',
    classification: 'Supermassive Black Hole',
    spectrum: 'Relativistic · 4.3M M☉',
    constellation: 'Sagittarius',
    magnitude: 9.5,
    distanceLy: '26,670 ly',
    apparentSize: '52 microarcsec',
    raHours: 17.761,
    decDeg: -29.01,
    position: raDecToCartesian(17.761, -29.01, 156),
    visualRadius: 11.2,
    cameraDistance: 22,
    note: 'Supermassive 4.3-million-solar-mass black hole anchoring the Milky Way core, bending its relativistic accretion disk into a luminous Einstein ring.',
  },
  {
    id: 'm31-andromeda',
    messier: 'M31',
    name: 'Andromeda Galaxy',
    kind: 'galaxy',
    classification: 'Barred Spiral Galaxy',
    spectrum: 'SA(s)b · ~1T Stars',
    constellation: 'Andromeda',
    magnitude: 3.4,
    distanceLy: '2.54M ly',
    apparentSize: '178 × 63 arcmin',
    raHours: 0.712,
    decDeg: 41.27,
    position: raDecToCartesian(0.712, 41.27, 166),
    visualRadius: 15.5,
    cameraDistance: 32,
    note: 'Nearest major spiral galaxy to the Milky Way, tilted 77° with a warm golden core, dark logarithmic dust lanes, and sapphire star-forming arms.',
  },
  {
    id: 'm13-hercules',
    messier: 'M13',
    name: 'Hercules Cluster',
    kind: 'globular',
    classification: 'Globular Star Cluster',
    spectrum: 'Population II · Halo',
    constellation: 'Hercules',
    magnitude: 5.8,
    distanceLy: '22,200 ly',
    apparentSize: '20 arcmin',
    raHours: 16.695,
    decDeg: 36.46,
    position: raDecToCartesian(16.695, 36.46, 164),
    visualRadius: 12.5,
    cameraDistance: 27,
    note: 'Dense spherical halo cluster binding over 300,000 ancient metal-poor stars older than 11 billion years.',
  },
];
