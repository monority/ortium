import {
  HALLEY_COMET,
  OBSERVATORY_STARS,
  SOL_BODY,
  SOLAR_MOONS,
  SOLAR_PLANETS,
  SPACECRAFT_CATALOG,
  type SpectralKey,
} from '../data/celestialCatalog';
import { DEEP_SKY_OBJECTS, DSO_SPECTRAL_KEY } from '../data/deepSkyCatalog';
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
import type { ModalsDictionary } from '../i18n/modalsDictionary';
import type { Locale } from '../i18n/types';

export interface ShareDetails {
  url: string;
  title: string;
  subtitle: string;
  spectral?: SpectralKey;
  excerpt: string;
}

export function resolveShareDetails(
  selected: PickedBody | null,
  vaultStars: VaultStarDTO[],
  locale: Locale,
  copy: ModalsDictionary['share'],
  vaultStarLabel: string,
  origin?: string,
): ShareDetails {
  const base = origin ?? (typeof window !== 'undefined' ? window.location.origin : 'https://ortium.monority.dev');

  if (!selected) {
    return { url: base, title: copy.defaultTitle, subtitle: copy.defaultSubtitle, excerpt: copy.defaultExcerpt };
  }

  if (selected.kind === 'observatory-star') {
    const raw = OBSERVATORY_STARS.find((item) => item.id === selected.id);
    const s = raw ? localizeStar(raw, locale) : undefined;
    return {
      url: `${base}/?body=${encodeURIComponent(selected.id)}`,
      title: s?.name ?? selected.id,
      subtitle: s ? `${s.designation} · ${s.constellation} · ${s.distanceLy}` : copy.defaultTitle,
      spectral: s?.spectralKey,
      excerpt: s?.note ?? '',
    };
  }

  if (selected.kind === 'deep-sky') {
    const raw = DEEP_SKY_OBJECTS.find((item) => item.id === selected.id);
    const dso = raw ? localizeDeepSky(raw, locale) : undefined;
    return {
      url: `${base}/?body=${encodeURIComponent(selected.id)}`,
      title: dso ? `${dso.messier} · ${dso.name}` : selected.id,
      subtitle: dso ? `${dso.classification} · ${dso.distanceLy}` : copy.defaultTitle,
      spectral: dso ? DSO_SPECTRAL_KEY[dso.kind] : 'O',
      excerpt: dso?.note ?? '',
    };
  }

  if (selected.kind === 'sol' || selected.kind === 'planet') {
    const rawP = selected.kind === 'planet' ? SOLAR_PLANETS.find((item) => item.id === selected.id) : null;
    const p = rawP ? localizePlanet(rawP, locale) : null;
    const sol = localizeSol(SOL_BODY, locale);
    return {
      url: `${base}/?body=${encodeURIComponent(selected.id)}`,
      title: p ? p.name : sol.name,
      subtitle: p ? `${p.classification} · ${p.distanceAu}` : sol.classification,
      spectral: p ? 'A' : 'G',
      excerpt: p ? p.summary : sol.summary,
    };
  }

  if (selected.kind === 'moon') {
    const rawM = SOLAR_MOONS.find((item) => item.id === selected.id);
    const m = rawM ? localizeMoon(rawM, locale) : undefined;
    return {
      url: `${base}/?body=${encodeURIComponent(selected.id)}`,
      title: m?.name ?? selected.id,
      subtitle: m ? `${m.classification} · ${m.orbitalPeriod}` : copy.defaultTitle,
      spectral: 'A',
      excerpt: m?.summary ?? '',
    };
  }

  if (selected.kind === 'comet') {
    const c = localizeComet(HALLEY_COMET, locale);
    return {
      url: `${base}/?body=halley`,
      title: c.name,
      subtitle: `${c.classification} · ${c.orbitalPeriod}`,
      spectral: 'O',
      excerpt: c.summary,
    };
  }

  if (selected.kind === 'spacecraft') {
    const rawSc = SPACECRAFT_CATALOG.find((item) => item.id === selected.id);
    const sc = rawSc ? localizeSpacecraft(rawSc, locale) : undefined;
    return {
      url: `${base}/?body=${encodeURIComponent(selected.id)}`,
      title: sc?.name ?? selected.id,
      subtitle: sc ? `${sc.classification} · ${sc.agency}` : copy.defaultTitle,
      spectral: 'K',
      excerpt: sc?.summary ?? '',
    };
  }

  const v = vaultStars.find((item) => item.id === selected.id);
  const classPrefix = locale === 'fr' ? 'Classe' : 'Class';
  return {
    url: `${base}/?star=${encodeURIComponent(selected.id)}`,
    title: v?.title ?? vaultStarLabel,
    subtitle: v ? `${vaultStarLabel} · ${classPrefix} ${v.spectralClass} · L ${Math.round(v.luminosity * 100)}%` : vaultStarLabel,
    spectral: v?.spectralClass,
    excerpt: v ? `“${v.message}”` : '',
  };
}
