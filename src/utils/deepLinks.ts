import { OBSERVATORY_STARS, SOLAR_MOONS, SOLAR_PLANETS, SPACECRAFT_CATALOG } from '../data/celestialCatalog';
import { DEEP_SKY_OBJECTS } from '../data/deepSkyCatalog';
import type { OrtiumMode, PickedBody } from '../engine/types';

export interface ParsedDeepLink {
  mode: OrtiumMode;
  target: PickedBody | null;
  requestedStarId?: string;
}

export function parseInitialDeepLink(): ParsedDeepLink {
  if (typeof window === 'undefined') {
    return { mode: 'observatory', target: null };
  }

  const params = new URLSearchParams(window.location.search);
  const starId = params.get('star')?.trim();
  if (starId) {
    return {
      mode: 'vault',
      target: { kind: 'vault-star', id: starId },
      requestedStarId: starId,
    };
  }

  const bodyId = params.get('body')?.trim().toLowerCase();
  if (!bodyId) {
    return { mode: 'observatory', target: null };
  }

  if (bodyId === 'sol') {
    return { mode: 'system', target: { kind: 'sol', id: 'sol' } };
  }
  if (bodyId === 'halley') {
    return { mode: 'system', target: { kind: 'comet', id: 'halley' } };
  }

  const craft = SPACECRAFT_CATALOG.find((c) => c.id === bodyId);
  if (craft) {
    return { mode: 'system', target: { kind: 'spacecraft', id: craft.id } };
  }

  const planet = SOLAR_PLANETS.find((p) => p.id === bodyId);
  if (planet) {
    return { mode: 'system', target: { kind: 'planet', id: planet.id } };
  }

  const moon = SOLAR_MOONS.find((m) => m.id === bodyId);
  if (moon) {
    return { mode: 'system', target: { kind: 'moon', id: moon.id } };
  }

  const obsStar = OBSERVATORY_STARS.find((s) => s.id === bodyId);
  if (obsStar) {
    return { mode: 'observatory', target: { kind: 'observatory-star', id: obsStar.id } };
  }

  const dso = DEEP_SKY_OBJECTS.find((item) => item.id === bodyId);
  if (dso) {
    return { mode: 'observatory', target: { kind: 'deep-sky', id: dso.id } };
  }

  return { mode: 'observatory', target: null };
}

export function syncUrlToSelection(target: PickedBody | null): void {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  url.searchParams.delete('body');
  url.searchParams.delete('star');

  if (target) {
    if (target.kind === 'vault-star') {
      url.searchParams.set('star', target.id);
    } else {
      url.searchParams.set('body', target.id);
    }
  }

  window.history.replaceState({}, '', url.toString());
}
