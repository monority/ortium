import { CONSTELLATION_STARS } from './constellationStars';
import { EXTENDED_CONSTELLATION_STARS } from './extendedConstellationStars';
import { raDecToCartesian } from '../astronomy/j2000Projection';
import type { PhotospherePreset, SpectralKey } from './spectralCatalog';

export type StellarPhenomenon =
  | 'binary-wd'
  | 'binary-gold-blue'
  | 'debris-disk'
  | 'dust-shell'
  | 'exoplanet';

export interface ObservatoryStar {
  id: string;
  name: string;
  designation: string;
  constellation: string;
  spectralType: string;
  spectralKey: SpectralKey;
  photospherePreset: PhotospherePreset;
  magnitude: number;
  distanceLy: string;
  temperatureK: string;
  tempKelvin: number;
  luminositySolar: number;
  radiusSolar: number;
  raHours: number;
  decDeg: number;
  phenomenon?: StellarPhenomenon;
  featured?: boolean;
  note: string;
  position: [number, number, number];
  visualRadius: number;
}

const ANCHOR_STARS: ObservatoryStar[] = [
  {
    id: 'sirius-a', name: 'Sirius A', designation: 'α Canis Majoris', constellation: 'Canis Major',
    spectralType: 'A1V + DA2', spectralKey: 'A', photospherePreset: 'main-white',
    magnitude: -1.46, distanceLy: '8.6 ly', temperatureK: '9,940 K', tempKelvin: 9940,
    luminositySolar: 25.4, radiusSolar: 1.71, raHours: 6.752, decDeg: -16.72,
    phenomenon: 'binary-wd', featured: true,
    note: 'Brightest star in Earth’s night sky, orbited by dense white dwarf companion Sirius B.',
    position: raDecToCartesian(6.752, -16.72, 108), visualRadius: 1.45,
  },
  {
    id: 'betelgeuse', name: 'Betelgeuse', designation: 'α Orionis', constellation: 'Orion',
    spectralType: 'M1-2 Ia-ab', spectralKey: 'M', photospherePreset: 'supergiant-red',
    magnitude: 0.42, distanceLy: '548 ly', temperatureK: '3,600 K', tempKelvin: 3600,
    luminositySolar: 126000, radiusSolar: 764, raHours: 5.919, decDeg: 7.41,
    phenomenon: 'dust-shell', featured: true,
    note: 'Red supergiant shedding vast circumstellar silicate dust envelopes across Orion’s shoulder.',
    position: raDecToCartesian(5.919, 7.41, 136), visualRadius: 2.35,
  },
  {
    id: 'rigel', name: 'Rigel', designation: 'β Orionis', constellation: 'Orion',
    spectralType: 'B8Ia', spectralKey: 'O', photospherePreset: 'supergiant-blue',
    magnitude: 0.13, distanceLy: '863 ly', temperatureK: '12,100 K', tempKelvin: 12100,
    luminositySolar: 120000, radiusSolar: 78.9, raHours: 5.242, decDeg: -8.20, featured: true,
    note: 'Blue supergiant radiating roughly 120,000 times the luminosity of Sol.',
    position: raDecToCartesian(5.242, -8.20, 144), visualRadius: 1.72,
  },
  {
    id: 'bellatrix', name: 'Bellatrix', designation: 'γ Orionis', constellation: 'Orion',
    spectralType: 'B2III', spectralKey: 'O', photospherePreset: 'supergiant-blue',
    magnitude: 1.64, distanceLy: '250 ly', temperatureK: '22,000 K', tempKelvin: 22000,
    luminositySolar: 9211, radiusSolar: 5.75, raHours: 5.419, decDeg: 6.35,
    note: 'Luminous blue giant forming Orion’s western shoulder.',
    position: raDecToCartesian(5.419, 6.35, 138), visualRadius: 1.02,
  },
  {
    id: 'mintaka', name: 'Mintaka', designation: 'δ Orionis', constellation: 'Orion',
    spectralType: 'O9.5II', spectralKey: 'O', photospherePreset: 'supergiant-blue',
    magnitude: 2.23, distanceLy: '1,200 ly', temperatureK: '29,500 K', tempKelvin: 29500,
    luminositySolar: 190000, radiusSolar: 16.5, raHours: 5.533, decDeg: -0.30,
    note: 'Westernmost star of Orion’s Belt sitting nearly squarely on the celestial equator.',
    position: raDecToCartesian(5.533, -0.30, 142), visualRadius: 0.98,
  },
  {
    id: 'alnilam', name: 'Alnilam', designation: 'ε Orionis', constellation: 'Orion',
    spectralType: 'B0Ia', spectralKey: 'O', photospherePreset: 'supergiant-blue',
    magnitude: 1.69, distanceLy: '2,000 ly', temperatureK: '27,000 K', tempKelvin: 27000,
    luminositySolar: 537000, radiusSolar: 32.4, raHours: 5.603, decDeg: -1.20, featured: true,
    note: 'Central blue supergiant of Orion’s Belt swept by a fierce 2,000 km/s stellar wind.',
    position: raDecToCartesian(5.603, -1.20, 146), visualRadius: 1.18,
  },
  {
    id: 'alnitak', name: 'Alnitak', designation: 'ζ Orionis', constellation: 'Orion',
    spectralType: 'O9.5Iab', spectralKey: 'O', photospherePreset: 'supergiant-blue',
    magnitude: 1.77, distanceLy: '1,260 ly', temperatureK: '29,500 K', tempKelvin: 29500,
    luminositySolar: 250000, radiusSolar: 20.0, raHours: 5.679, decDeg: -1.94,
    note: 'Eastern anchor of Orion’s Belt illuminating the neighboring Flame and Horsehead nebulae.',
    position: raDecToCartesian(5.679, -1.94, 143), visualRadius: 1.04,
  },
  {
    id: 'saiph', name: 'Saiph', designation: 'κ Orionis', constellation: 'Orion',
    spectralType: 'B0.5Ia', spectralKey: 'O', photospherePreset: 'supergiant-blue',
    magnitude: 2.09, distanceLy: '650 ly', temperatureK: '26,500 K', tempKelvin: 26500,
    luminositySolar: 56881, radiusSolar: 22.2, raHours: 5.796, decDeg: -9.67,
    note: 'Hot supergiant anchoring the southeastern knee of Orion.',
    position: raDecToCartesian(5.796, -9.67, 140), visualRadius: 0.92,
  },
  {
    id: 'vega', name: 'Vega', designation: 'α Lyrae', constellation: 'Lyra',
    spectralType: 'A0Va', spectralKey: 'A', photospherePreset: 'main-white',
    magnitude: 0.03, distanceLy: '25.0 ly', temperatureK: '9,602 K', tempKelvin: 9602,
    luminositySolar: 40.1, radiusSolar: 2.36, raHours: 18.616, decDeg: 38.78,
    phenomenon: 'debris-disk', featured: true,
    note: 'Rapidly rotating oblate star surrounded by a dusty infrared debris disk.',
    position: raDecToCartesian(18.616, 38.78, 114), visualRadius: 1.35,
  },
  {
    id: 'arcturus', name: 'Arcturus', designation: 'α Boötis', constellation: 'Boötes',
    spectralType: 'K1.5III', spectralKey: 'K', photospherePreset: 'giant-orange',
    magnitude: -0.05, distanceLy: '36.7 ly', temperatureK: '4,286 K', tempKelvin: 4286,
    luminositySolar: 170, radiusSolar: 25.4, raHours: 14.261, decDeg: 19.18, featured: true,
    note: 'Ancient thick-disk orange giant moving nearly perpendicular to the galactic plane.',
    position: raDecToCartesian(14.261, 19.18, 116), visualRadius: 1.82,
  },
  {
    id: 'polaris', name: 'Polaris', designation: 'α Ursae Minoris', constellation: 'Ursa Minor',
    spectralType: 'F7Ib', spectralKey: 'G', photospherePreset: 'giant-orange',
    magnitude: 1.98, distanceLy: '433 ly', temperatureK: '6,015 K', tempKelvin: 6015,
    luminositySolar: 1260, radiusSolar: 37.5, raHours: 2.530, decDeg: 89.26, featured: true,
    note: 'Triple Cepheid supergiant aligned within one degree of the north celestial pole.',
    position: raDecToCartesian(2.530, 89.26, 148), visualRadius: 1.25,
  },
  {
    id: 'deneb', name: 'Deneb', designation: 'α Cygni', constellation: 'Cygnus',
    spectralType: 'A2Ia', spectralKey: 'A', photospherePreset: 'main-white',
    magnitude: 1.25, distanceLy: '2,615 ly', temperatureK: '8,525 K', tempKelvin: 8525,
    luminositySolar: 196000, radiusSolar: 203, raHours: 20.690, decDeg: 45.28, featured: true,
    note: 'Luminous A-type supergiant crowning the tail of Cygnus and the Summer Triangle.',
    position: raDecToCartesian(20.690, 45.28, 158), visualRadius: 1.52,
  },
  {
    id: 'albireo', name: 'Albireo', designation: 'β Cygni', constellation: 'Cygnus',
    spectralType: 'K3II + B8V', spectralKey: 'K', photospherePreset: 'giant-orange',
    magnitude: 3.08, distanceLy: '430 ly', temperatureK: '4,270 K', tempKelvin: 4270,
    luminositySolar: 1200, radiusSolar: 69, raHours: 19.512, decDeg: 27.96,
    phenomenon: 'binary-gold-blue', featured: true,
    note: 'Contrasting amber giant and sapphire B-type double star marking the beak of Cygnus.',
    position: raDecToCartesian(19.512, 27.96, 140), visualRadius: 1.24,
  },
  {
    id: 'antares', name: 'Antares', designation: 'α Scorpii', constellation: 'Scorpius',
    spectralType: 'M1.5Iab', spectralKey: 'M', photospherePreset: 'supergiant-red',
    magnitude: 0.96, distanceLy: '550 ly', temperatureK: '3,660 K', tempKelvin: 3660,
    luminositySolar: 75900, radiusSolar: 680, raHours: 16.490, decDeg: -26.43,
    phenomenon: 'dust-shell', featured: true,
    note: 'Crimson supergiant heart of Scorpius wreathed in a tenuous circumstellar dust shell.',
    position: raDecToCartesian(16.490, -26.43, 144), visualRadius: 2.15,
  },
  {
    id: 'proxima', name: 'Proxima Centauri', designation: 'α Centauri C', constellation: 'Centaurus',
    spectralType: 'M5.5Ve', spectralKey: 'M', photospherePreset: 'dwarf-red',
    magnitude: 11.13, distanceLy: '4.24 ly', temperatureK: '3,042 K', tempKelvin: 3042,
    luminositySolar: 0.0017, radiusSolar: 0.154, raHours: 14.495, decDeg: -62.68,
    phenomenon: 'exoplanet', featured: true,
    note: 'Nearest known star to Sol, orbited closely by temperate rocky exoplanet Proxima b.',
    position: raDecToCartesian(14.495, -62.68, 96), visualRadius: 0.78,
  },
];

export const OBSERVATORY_STARS: ObservatoryStar[] = [
  ...ANCHOR_STARS,
  ...CONSTELLATION_STARS,
  ...EXTENDED_CONSTELLATION_STARS,
];
