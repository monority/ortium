import type { PlanetKey } from '../data/solarCatalog';

interface KeplerElement {
  L0Deg: number;      // Mean longitude at J2000.0 (degrees)
  rateDegDay: number; // Mean daily motion (degrees / Julian day)
  ecc: number;        // Orbital eccentricity
  varpiDeg: number;   // Longitude of perihelion (degrees)
}

// NASA/JPL approximate J2000.0 planetary orbital elements
const KEPLER_J2000: Record<PlanetKey, KeplerElement> = {
  mercury: { L0Deg: 252.2509, rateDegDay: 4.09233445, ecc: 0.20563, varpiDeg: 77.4561 },
  venus:   { L0Deg: 181.9798, rateDegDay: 1.60213034, ecc: 0.00677, varpiDeg: 131.5637 },
  earth:   { L0Deg: 100.4664, rateDegDay: 0.98560911, ecc: 0.01671, varpiDeg: 102.9373 },
  mars:    { L0Deg: 355.4330, rateDegDay: 0.52403295, ecc: 0.09341, varpiDeg: 336.0602 },
  jupiter: { L0Deg: 34.3515,  rateDegDay: 0.08309121, ecc: 0.04849, varpiDeg: 14.3312 },
  saturn:  { L0Deg: 50.0774,  rateDegDay: 0.03345965, ecc: 0.05551, varpiDeg: 93.0572 },
  uranus:  { L0Deg: 314.0550, rateDegDay: 0.01173129, ecc: 0.04630, varpiDeg: 173.0052 },
  neptune: { L0Deg: 304.3487, rateDegDay: 0.00598106, ecc: 0.00899, varpiDeg: 48.1203 },
  pluto:   { L0Deg: 238.9288, rateDegDay: 0.00397557, ecc: 0.24881, varpiDeg: 224.0668 },
};

const DEG2RAD = Math.PI / 180;
const J2000_UNIX_MS = Date.UTC(2000, 0, 1, 12, 0, 0);

function daysSinceJ2000(date: Date): number {
  return (date.getTime() - J2000_UNIX_MS) / 86_400_000;
}

export function computePlanetHeliocentricAngles(date = new Date()): Record<PlanetKey, number> {
  const d = daysSinceJ2000(date);
  const result = {} as Record<PlanetKey, number>;

  for (const key of Object.keys(KEPLER_J2000) as PlanetKey[]) {
    const el = KEPLER_J2000[key];
    const L = (el.L0Deg + el.rateDegDay * d) % 360;
    const M = (L - el.varpiDeg) * DEG2RAD;
    // Second-order equation of the center for realistic true longitude
    const eqCenter =
      (2 * el.ecc - 0.25 * Math.pow(el.ecc, 3)) * Math.sin(M) +
      1.25 * el.ecc * el.ecc * Math.sin(2 * M);
    const trueLonRad = L * DEG2RAD + eqCenter;
    // Three.js XZ plane uses counter-clockwise prograde orbital motion (-trueLonRad)
    result[key] = -trueLonRad;
  }

  return result;
}

export interface EphemerisPreset {
  id: string;
  label: string;
  isoDate: string;
}

export const EPHEMERIS_MIN_ISO = '1900-01-01';
export const EPHEMERIS_MAX_ISO = '2150-12-31';

export const EPHEMERIS_PRESETS: readonly EphemerisPreset[] = [
  { id: 'j2000', label: 'J2000', isoDate: '2000-01-01' },
  { id: 'apollo11', label: 'Apollo 11', isoDate: '1969-07-20' },
  { id: 'halley2061', label: 'Halley 2061', isoDate: '2061-07-28' },
];

export function toIsoDateInput(date = new Date()): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseIsoUtcDate(iso: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1900 || year > 2150 || month < 1 || month > 12 || day < 1 || day > 31) return null;
  const parsed = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  if (parsed.getUTCFullYear() !== year || parsed.getUTCMonth() !== month - 1 || parsed.getUTCDate() !== day) {
    return null;
  }
  return parsed;
}

export function formatUtcEphemerisDate(date = new Date()): string {
  return `${toIsoDateInput(date)} UTC`;
}
