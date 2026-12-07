import type {
  CometSpec,
  MoonSpec,
  ObservatoryStar,
  PlanetSpec,
  SOL_BODY,
  SpacecraftSpec,
  SpectralKey,
} from '../data/celestialCatalog';
import { SPECTRAL_CLASSES } from '../data/celestialCatalog';
import type { DeepSkyObject } from '../data/deepSkyCatalog';
import type { ComparableBody } from '../data/scaleComparatorCatalog';
import { CONSTELLATION_NAMES_FR, DEEP_SKY_FR, SPECTRAL_LABELS_FR, STARS_FR } from './catalogSkyFr';
import { HALLEY_FR, MOONS_FR, PLANETS_FR, SOL_FR, SPACECRAFT_FR } from './catalogSolarFr';
import type { Locale } from './types';

export type SolSpec = typeof SOL_BODY;

function localizeUnits(value: string, locale: Locale): string {
  if (locale === 'en') return value;
  return value
    .replace(/\bly\b/g, 'al')
    .replace(/\bAU\b/g, 'UA')
    .replace(/\byr\b/g, 'ans')
    .replace(/\bd\b/g, 'j')
    .replace(/\barcmin\b/g, '′')
    .replace(/\bmicroarcsec\b/g, 'µas')
    .replace(/\(retro\)/g, '(rétro)')
    .replace(/\bEarth LEO\b/g, 'OBT Terre')
    .replace(/\bLEO\b/g, 'OBT')
    .replace(/\bDeep Space\b/g, 'Espace profond')
    .replace(/\bHeliopause\b/g, 'Héliopause')
    .replace(/\bL2 Halo\b/g, 'Halo L2')
    .replace(/\bL2 halo\b/g, 'halo L2');
}

export function localizeConstellationName(name: string, locale: Locale): string {
  if (locale === 'en') return name;
  return CONSTELLATION_NAMES_FR[name] ?? name;
}

export function localizeSpectralLabel(key: SpectralKey, locale: Locale): string {
  return locale === 'fr' ? SPECTRAL_LABELS_FR[key] : SPECTRAL_CLASSES[key].label;
}

export function localizeSol(sol: SolSpec, locale: Locale): SolSpec {
  if (locale === 'en') return sol;
  return {
    ...sol,
    name: SOL_FR.name ?? sol.name,
    classification: SOL_FR.classification ?? sol.classification,
    distanceAu: localizeUnits(sol.distanceAu, locale),
    summary: SOL_FR.summary ?? sol.summary,
  };
}

export function localizePlanet(planet: PlanetSpec, locale: Locale): PlanetSpec {
  if (locale === 'en') return planet;
  const ov = PLANETS_FR[planet.id];
  return {
    ...planet,
    name: ov.name ?? planet.name,
    classification: ov.classification ?? planet.classification,
    summary: ov.summary ?? planet.summary,
    distanceAu: localizeUnits(planet.distanceAu, locale),
    dayLength: localizeUnits(planet.dayLength, locale),
  };
}

export function localizeMoon(moon: MoonSpec, locale: Locale): MoonSpec {
  if (locale === 'en') return moon;
  const ov = MOONS_FR[moon.id];
  return {
    ...moon,
    name: ov.name ?? moon.name,
    classification: ov.classification ?? moon.classification,
    summary: ov.summary ?? moon.summary,
    orbitalPeriod: localizeUnits(moon.orbitalPeriod, locale),
  };
}

export function localizeComet(comet: CometSpec, locale: Locale): CometSpec {
  if (locale === 'en') return comet;
  return {
    ...comet,
    name: HALLEY_FR.name ?? comet.name,
    designation: HALLEY_FR.designation ?? comet.designation,
    classification: HALLEY_FR.classification ?? comet.classification,
    summary: HALLEY_FR.summary ?? comet.summary,
    orbitalPeriod: localizeUnits(comet.orbitalPeriod, locale),
    perihelionAu: localizeUnits(comet.perihelionAu, locale),
    aphelionAu: localizeUnits(comet.aphelionAu, locale),
  };
}

export function localizeSpacecraft(craft: SpacecraftSpec, locale: Locale): SpacecraftSpec {
  if (locale === 'en') return craft;
  const ov = SPACECRAFT_FR[craft.id];
  return {
    ...craft,
    name: ov.name ?? craft.name,
    designation: ov.designation ?? craft.designation,
    classification: ov.classification ?? craft.classification,
    orbitLabel: ov.orbitLabel ?? craft.orbitLabel,
    distanceLabel: localizeUnits(craft.distanceLabel, locale),
    velocityLabel: localizeUnits(craft.velocityLabel, locale),
    spanMeters: ov.spanMeters ?? craft.spanMeters,
    summary: ov.summary ?? craft.summary,
  };
}

export function localizeDeepSky(obj: DeepSkyObject, locale: Locale): DeepSkyObject {
  if (locale === 'en') return obj;
  const ov = DEEP_SKY_FR[obj.id];
  return {
    ...obj,
    name: ov?.name ?? obj.name,
    classification: ov?.classification ?? obj.classification,
    spectrum: ov?.spectrum ?? obj.spectrum,
    constellation: localizeConstellationName(obj.constellation, locale),
    distanceLy: localizeUnits(obj.distanceLy, locale),
    apparentSize: localizeUnits(obj.apparentSize, locale),
    note: ov?.note ?? obj.note,
  };
}

export function localizeStar(star: ObservatoryStar, locale: Locale): ObservatoryStar {
  if (locale === 'en') return star;
  const ov = STARS_FR[star.id];
  const constellationFr = localizeConstellationName(star.constellation, locale);
  return {
    ...star,
    name: ov?.name ?? star.name,
    constellation: constellationFr,
    distanceLy: localizeUnits(star.distanceLy, locale),
    note: ov?.note ?? `Étoile cataloguée de la constellation ${constellationFr} (${star.spectralType}).`,
  };
}

export function localizeComparableBody(body: ComparableBody, locale: Locale): ComparableBody {
  if (locale === 'en') return body;
  const frName =
    body.id === 'sol'
      ? SOL_FR.name
      : PLANETS_FR[body.id as keyof typeof PLANETS_FR]?.name
        ?? MOONS_FR[body.id as keyof typeof MOONS_FR]?.name
        ?? SPACECRAFT_FR[body.id as keyof typeof SPACECRAFT_FR]?.name
        ?? (body.id === 'halley' ? HALLEY_FR.name : undefined);
  const frDist =
    body.distanceLabel === 'Jupiter' || body.distanceLabel === 'Saturn' || body.distanceLabel === 'Pluto'
      ? (PLANETS_FR[body.distanceLabel.toLowerCase() as keyof typeof PLANETS_FR]?.name ?? body.distanceLabel)
      : localizeUnits(body.distanceLabel, locale);
  return {
    ...body,
    name: frName ?? body.name,
    distanceLabel: frDist,
    gravityLabel: localizeUnits(body.gravityLabel, locale),
  };
}

export function formatLocalizedDiameter(km: number, locale: Locale): string {
  const numLocale = locale === 'fr' ? 'fr-FR' : 'en-US';
  if (km >= 100) return `${Math.round(km).toLocaleString(numLocale)} km`;
  if (km >= 1) return `${km.toLocaleString(numLocale, { maximumFractionDigits: 1, minimumFractionDigits: 1 })} km`;
  return `${Math.round(km * 1000).toLocaleString(numLocale)} m`;
}

export function formatLocalizedRatio(dominant: number, locale: Locale): string {
  const numLocale = locale === 'fr' ? 'fr-FR' : 'en-US';
  const formatted =
    dominant >= 1000
      ? Math.round(dominant).toLocaleString(numLocale)
      : dominant >= 10
        ? dominant.toLocaleString(numLocale, { maximumFractionDigits: 1, minimumFractionDigits: 1 })
        : dominant.toLocaleString(numLocale, { maximumFractionDigits: 2, minimumFractionDigits: 2 });
  return locale === 'fr' ? `${formatted}× plus grand` : `${formatted}× larger`;
}
