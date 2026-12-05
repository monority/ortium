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

export function resolveTargetLabel(
  mode: OrtiumMode,
  selected: PickedBody | null,
  vaultStars: VaultStarDTO[],
): string {
  if (selected?.kind === 'observatory-star') {
    return OBSERVATORY_STARS.find((s) => s.id === selected.id)?.name ?? 'Observatory';
  }
  if (selected?.kind === 'deep-sky') {
    const dso = DEEP_SKY_OBJECTS.find((item) => item.id === selected.id);
    return dso ? `${dso.messier} ${dso.name}` : 'Deep Sky';
  }
  if (selected?.kind === 'sol') return SOL_BODY.name;
  if (selected?.kind === 'planet') {
    return SOLAR_PLANETS.find((p) => p.id === selected.id)?.name ?? 'Solar System';
  }
  if (selected?.kind === 'moon') {
    return SOLAR_MOONS.find((m) => m.id === selected.id)?.name ?? 'Moon';
  }
  if (selected?.kind === 'comet') return HALLEY_COMET.name;
  if (selected?.kind === 'spacecraft') {
    return SPACECRAFT_CATALOG.find((c) => c.id === selected.id)?.name ?? 'Spacecraft';
  }
  if (selected?.kind === 'vault-star') {
    return vaultStars.find((s) => s.id === selected.id)?.title ?? 'Vault Star';
  }
  if (mode === 'observatory') return 'Catalog';
  if (mode === 'system') return 'Bodies';
  return 'Vault';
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
