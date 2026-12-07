import {
  HALLEY_COMET,
  OBSERVATORY_STARS,
  SOL_BODY,
  SOLAR_MOONS,
  SOLAR_PLANETS,
  SPACECRAFT_CATALOG,
} from '../data/celestialCatalog';
import { DEEP_SKY_OBJECTS } from '../data/deepSkyCatalog';
import type { PickedBody, VaultStarDTO } from '../engine/types';
import {
  localizeComet,
  localizeDeepSky,
  localizeMoon,
  localizePlanet,
  localizeSol,
  localizeSpacecraft,
  localizeStar,
} from '../i18n/catalogLocalization';
import type { Locale } from '../i18n/types';

export interface SearchEntry {
  key: string;
  title: string;
  meta: string;
  section: string;
  searchBlob: string;
  target: PickedBody;
}

export interface SearchSectionLabels {
  observatory: string;
  system: string;
  vault: string;
}

function normalizeQuery(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function buildSearchIndex(
  vaultStars: VaultStarDTO[],
  locale: Locale,
  sections: SearchSectionLabels,
): SearchEntry[] {
  const obs: SearchEntry[] = [
    ...OBSERVATORY_STARS.map((raw) => {
      const s = localizeStar(raw, locale);
      return {
        key: `obs:${s.id}`,
        title: s.name,
        meta: `${s.constellation} · ${s.spectralType} · ${s.distanceLy}`,
        section: sections.observatory,
        searchBlob: normalizeQuery(`${raw.name} ${raw.constellation} ${s.name} ${s.constellation} ${s.designation} ${s.spectralType}`),
        target: { kind: 'observatory-star' as const, id: s.id },
      };
    }),
    ...DEEP_SKY_OBJECTS.map((raw) => {
      const dso = localizeDeepSky(raw, locale);
      return {
        key: `dso:${dso.id}`,
        title: `${dso.messier} · ${dso.name}`,
        meta: `${dso.classification} · ${dso.constellation} · ${dso.distanceLy}`,
        section: sections.observatory,
        searchBlob: normalizeQuery(`${raw.messier} ${raw.name} ${raw.constellation} ${dso.name} ${dso.constellation} ${dso.classification}`),
        target: { kind: 'deep-sky' as const, id: dso.id },
      };
    }),
  ];

  const sol = localizeSol(SOL_BODY, locale);
  const halley = localizeComet(HALLEY_COMET, locale);

  const sys: SearchEntry[] = [
    {
      key: 'sys:sol',
      title: sol.name,
      meta: sol.classification,
      section: sections.system,
      searchBlob: normalizeQuery(`${SOL_BODY.name} sun soleil ${sol.name} ${sol.classification}`),
      target: { kind: 'sol', id: 'sol' },
    },
    ...SOLAR_PLANETS.map((raw) => {
      const p = localizePlanet(raw, locale);
      return {
        key: `sys:${p.id}`,
        title: p.name,
        meta: `${p.classification} · ${p.distanceAu}`,
        section: sections.system,
        searchBlob: normalizeQuery(`${raw.name} ${p.name} ${p.classification}`),
        target: { kind: 'planet' as const, id: p.id },
      };
    }),
    {
      key: 'sys:halley',
      title: halley.name,
      meta: `${halley.classification} · ${halley.orbitalPeriod}`,
      section: sections.system,
      searchBlob: normalizeQuery(`${HALLEY_COMET.name} comet comete ${halley.name} ${halley.classification}`),
      target: { kind: 'comet', id: 'halley' },
    },
    ...SPACECRAFT_CATALOG.map((raw) => {
      const c = localizeSpacecraft(raw, locale);
      return {
        key: `craft:${c.id}`,
        title: `${c.name} · ${c.designation}`,
        meta: `${c.classification} · ${c.orbitLabel}`,
        section: sections.system,
        searchBlob: normalizeQuery(`${raw.name} ${raw.designation} ${c.name} ${c.designation} ${c.classification}`),
        target: { kind: 'spacecraft' as const, id: c.id },
      };
    }),
    ...SOLAR_MOONS.map((raw) => {
      const m = localizeMoon(raw, locale);
      return {
        key: `moon:${m.id}`,
        title: m.name,
        meta: `${m.classification} · ${m.orbitalPeriod}`,
        section: sections.system,
        searchBlob: normalizeQuery(`${raw.name} ${m.name} ${m.classification} ${raw.parent}`),
        target: { kind: 'moon' as const, id: m.id },
      };
    }),
  ];

  const vault: SearchEntry[] = vaultStars.map((v) => ({
    key: `vault:${v.id}`,
    title: v.title,
    meta: `${locale === 'fr' ? 'Classe' : 'Class'} ${v.spectralClass} · L ${Math.round(v.luminosity * 100)}%`,
    section: sections.vault,
    searchBlob: normalizeQuery(`${v.title} ${v.spectralClass} ${sections.vault} vault sanctuaire`),
    target: { kind: 'vault-star', id: v.id },
  }));

  return [...obs, ...sys, ...vault];
}

export function filterSearchEntries(entries: readonly SearchEntry[], query: string): SearchEntry[] {
  const q = normalizeQuery(query.trim());
  if (!q) return entries.slice(0, 14);
  return entries.filter((entry) => entry.searchBlob.includes(q)).slice(0, 18);
}
