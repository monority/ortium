import type * as THREE from 'three';
import { SPACECRAFT_CATALOG } from '../data/celestialCatalog';
import type { SolarSystemLayer } from './scene/solar/solarSystemBuilder';
import type { ObservatoryLayer } from './scene/observatory/starfieldBuilder';
import type { VaultLayer } from './scene/vault/vaultBuilder';
import type { OrtiumMode, PickedBody } from './types';

export interface FocusResolution {
  targetMode: OrtiumMode;
  found: boolean;
  offsetDistance: number;
  followPlanet: boolean;
}

export function resolveBodyMode(body: PickedBody): OrtiumMode {
  if (
    body.kind === 'sol' ||
    body.kind === 'planet' ||
    body.kind === 'moon' ||
    body.kind === 'comet' ||
    body.kind === 'spacecraft'
  ) {
    return 'system';
  }
  if (body.kind === 'vault-star') return 'vault';
  return 'observatory';
}

export function resolveBodyFocus(params: {
  body: PickedBody;
  outPos: THREE.Vector3;
  observatory: ObservatoryLayer;
  vault: VaultLayer;
  ensureSolarSystem: () => SolarSystemLayer;
}): FocusResolution {
  const { body, outPos, observatory, vault, ensureSolarSystem } = params;
  const targetMode = resolveBodyMode(body);

  if (body.kind === 'observatory-star') {
    const found = observatory.getStarPosition(body.id, outPos);
    const radius = observatory.getStarRadius(body.id);
    return { targetMode, found, offsetDistance: Math.max(8.5, radius * 5.8), followPlanet: false };
  }

  if (body.kind === 'deep-sky') {
    const found = observatory.getDeepSkyPosition(body.id, outPos);
    return {
      targetMode,
      found,
      offsetDistance: observatory.getDeepSkyCameraDistance(body.id),
      followPlanet: false,
    };
  }

  if (body.kind === 'sol' || body.kind === 'planet') {
    const solar = ensureSolarSystem();
    const found = solar.getBodyPosition(body.id, outPos);
    return {
      targetMode,
      found,
      offsetDistance: Math.max(11.5, solar.getBodyRadius(body.id) * 4.0),
      followPlanet: body.kind === 'planet',
    };
  }

  if (body.kind === 'moon') {
    const solar = ensureSolarSystem();
    const found = solar.getMoonPosition(body.id, outPos);
    const radius = solar.getMoonRadius(body.id);
    return { targetMode, found, offsetDistance: Math.max(4.8, radius * 5.4), followPlanet: true };
  }

  if (body.kind === 'comet') {
    const solar = ensureSolarSystem();
    const found = solar.getCometPosition(outPos);
    return { targetMode, found, offsetDistance: 17.5, followPlanet: true };
  }

  if (body.kind === 'spacecraft') {
    const solar = ensureSolarSystem();
    const found = solar.getSpacecraftPosition(body.id, outPos);
    const spec = SPACECRAFT_CATALOG.find((s) => s.id === body.id);
    return { targetMode, found, offsetDistance: spec?.focusDistance ?? 3.4, followPlanet: true };
  }

  const found = vault.getStarPosition(body.id, outPos);
  return { targetMode, found, offsetDistance: 13.5, followPlanet: false };
}
