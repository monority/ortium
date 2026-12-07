import {
  HALLEY_COMET,
  OBSERVATORY_STARS,
  SOL_BODY,
  SOLAR_MOONS,
  SOLAR_PLANETS,
  SPACECRAFT_CATALOG,
} from '../data/celestialCatalog';
import { DEEP_SKY_OBJECTS } from '../data/deepSkyCatalog';
import type { OrtiumMode, PickedBody, VaultStarDTO } from '../engine/types';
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
import { UI_DICTIONARY } from '../i18n/uiDictionary';

export function resolveTargetLabel(
  mode: OrtiumMode,
  selected: PickedBody | null,
  vaultStars: VaultStarDTO[],
  locale: Locale = 'en',
): string {
  const dock = UI_DICTIONARY[locale].dock;
  if (selected?.kind === 'observatory-star') {
    const found = OBSERVATORY_STARS.find((s) => s.id === selected.id);
    return found ? localizeStar(found, locale).name : dock.targetObservatory;
  }
  if (selected?.kind === 'deep-sky') {
    const dso = DEEP_SKY_OBJECTS.find((item) => item.id === selected.id);
    return dso ? `${dso.messier} ${localizeDeepSky(dso, locale).name}` : dock.targetObservatory;
  }
  if (selected?.kind === 'sol') return localizeSol(SOL_BODY, locale).name;
  if (selected?.kind === 'planet') {
    const found = SOLAR_PLANETS.find((p) => p.id === selected.id);
    return found ? localizePlanet(found, locale).name : dock.targetSystem;
  }
  if (selected?.kind === 'moon') {
    const found = SOLAR_MOONS.find((m) => m.id === selected.id);
    return found ? localizeMoon(found, locale).name : dock.targetSystem;
  }
  if (selected?.kind === 'comet') return localizeComet(HALLEY_COMET, locale).name;
  if (selected?.kind === 'spacecraft') {
    const found = SPACECRAFT_CATALOG.find((c) => c.id === selected.id);
    return found ? localizeSpacecraft(found, locale).name : dock.targetSystem;
  }
  if (selected?.kind === 'vault-star') {
    return vaultStars.find((s) => s.id === selected.id)?.title ?? dock.targetVault;
  }
  if (mode === 'observatory') return dock.targetObservatory;
  if (mode === 'system') return dock.targetSystem;
  return dock.targetVault;
}

export function pickDriftTarget(
  mode: OrtiumMode,
  selected: PickedBody | null,
  vaultStars: VaultStarDTO[],
): PickedBody {
  let allTargets: PickedBody[];

  if (mode === 'system') {
    allTargets = [
      { kind: 'sol', id: 'sol' },
      ...SOLAR_PLANETS.map((p) => ({ kind: 'planet' as const, id: p.id })),
      ...SPACECRAFT_CATALOG.map((c) => ({ kind: 'spacecraft' as const, id: c.id })),
      { kind: 'moon', id: 'moon' },
      { kind: 'moon', id: 'io' },
      { kind: 'moon', id: 'europa' },
      { kind: 'moon', id: 'titan' },
      { kind: 'comet', id: 'halley' },
    ];
  } else if (mode === 'vault' && vaultStars.length > 0) {
    allTargets = vaultStars.map((s) => ({ kind: 'vault-star' as const, id: s.id }));
  } else {
    allTargets = [
      ...OBSERVATORY_STARS.map((s) => ({ kind: 'observatory-star' as const, id: s.id })),
      ...DEEP_SKY_OBJECTS.map((d) => ({ kind: 'deep-sky' as const, id: d.id })),
    ];
  }

  const candidates = allTargets.filter(
    (t) => !(selected && selected.kind === t.kind && selected.id === t.id),
  );
  const pool = candidates.length > 0 ? candidates : allTargets;
  return pool[Math.floor(Math.random() * pool.length)];
}
