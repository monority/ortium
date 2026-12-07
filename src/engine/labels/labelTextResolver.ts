import type {
  CometSpec,
  MoonSpec,
  ObservatoryStar,
  PlanetSpec,
  SpacecraftSpec,
  SpectralKey,
} from '../../data/celestialCatalog';
import type { SolSpec } from '../../i18n/catalogLocalization';
import {
  localizeComet,
  localizeConstellationName,
  localizeDeepSky,
  localizeMoon,
  localizePlanet,
  localizeSol,
  localizeSpacecraft,
  localizeStar,
} from '../../i18n/catalogLocalization';
import type { DeepSkyObject } from '../../data/deepSkyCatalog';
import type { Locale } from '../../i18n/types';

export function formatStarCallout(star: ObservatoryStar, locale: Locale): [string, string] {
  const s = localizeStar(star, locale);
  return [s.name, s.constellation];
}

export function formatDeepSkyCallout(dso: DeepSkyObject, locale: Locale): [string, string] {
  const d = localizeDeepSky(dso, locale);
  return [`${d.messier} ${d.name}`, d.constellation];
}

export function formatSolCallout(sol: SolSpec, locale: Locale): string {
  return localizeSol(sol, locale).name;
}

export function formatPlanetCallout(planet: PlanetSpec, locale: Locale): [string, string] {
  const p = localizePlanet(planet, locale);
  return [p.name, p.distanceAu];
}

export function formatMoonCallout(moon: MoonSpec, locale: Locale): [string, string] {
  const m = localizeMoon(moon, locale);
  return [m.name, m.orbitalPeriod];
}

export function formatCometCallout(comet: CometSpec, locale: Locale): [string, string] {
  const c = localizeComet(comet, locale);
  return [c.name, c.orbitalPeriod];
}

export function formatSpacecraftCallout(craft: SpacecraftSpec, locale: Locale): [string, string] {
  const sc = localizeSpacecraft(craft, locale);
  return [sc.name, sc.orbitLabel];
}

export function formatVaultClassCallout(spectralClass: SpectralKey, locale: Locale): string {
  return locale === 'fr' ? `Classe ${spectralClass}` : `Class ${spectralClass}`;
}

export function formatConstellationCallout(name: string, locale: Locale): string {
  return localizeConstellationName(name, locale);
}
