import {
  HALLEY_COMET,
  OBSERVATORY_STARS,
  SOL_BODY,
  SOLAR_MOONS,
  SOLAR_PLANETS,
  SPACECRAFT_CATALOG,
} from '../../data/celestialCatalog';
import { DEEP_SKY_OBJECTS } from '../../data/deepSkyCatalog';
import {
  localizeComet,
  localizeDeepSky,
  localizeMoon,
  localizePlanet,
  localizeSol,
  localizeSpacecraft,
  localizeStar,
} from '../../i18n/catalogLocalization';
import type { Locale } from '../../i18n/types';
import type { PickedBody, VaultStarDTO } from '../types';

export function resolveHoverLabel(
  picked: PickedBody | null,
  vaultStars: readonly VaultStarDTO[],
  locale: Locale,
): string | null {
  if (!picked) return null;

  if (picked.kind === 'sol') {
    const sol = localizeSol(SOL_BODY, locale);
    return `${sol.name} · ${sol.classification}`;
  }
  if (picked.kind === 'comet') {
    const comet = localizeComet(HALLEY_COMET, locale);
    return `${comet.name} · ${comet.classification}`;
  }
  if (picked.kind === 'planet') {
    const raw = SOLAR_PLANETS.find((p) => p.id === picked.id);
    if (!raw) return null;
    const planet = localizePlanet(raw, locale);
    return `${planet.name} · ${planet.classification}`;
  }
  if (picked.kind === 'moon') {
    const raw = SOLAR_MOONS.find((m) => m.id === picked.id);
    if (!raw) return null;
    const moon = localizeMoon(raw, locale);
    return `${moon.name} · ${moon.classification}`;
  }
  if (picked.kind === 'spacecraft') {
    const raw = SPACECRAFT_CATALOG.find((c) => c.id === picked.id);
    if (!raw) return null;
    const craft = localizeSpacecraft(raw, locale);
    return `${craft.name} · ${craft.classification}`;
  }
  if (picked.kind === 'observatory-star') {
    const raw = OBSERVATORY_STARS.find((s) => s.id === picked.id);
    if (!raw) return null;
    const star = localizeStar(raw, locale);
    return `${star.name} · ${star.constellation}`;
  }
  if (picked.kind === 'deep-sky') {
    const raw = DEEP_SKY_OBJECTS.find((d) => d.id === picked.id);
    if (!raw) return null;
    const dso = localizeDeepSky(raw, locale);
    return `${dso.messier} ${dso.name} · ${dso.classification}`;
  }

  const vaultStar = vaultStars.find((v) => v.id === picked.id);
  if (!vaultStar) return null;
  const cls = locale === 'fr' ? `Classe ${vaultStar.spectralClass}` : `Class ${vaultStar.spectralClass}`;
  return `${vaultStar.title} · ${cls}`;
}
