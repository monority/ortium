import * as THREE from 'three';
import {
  HALLEY_COMET,
  OBSERVATORY_STARS,
  SOL_BODY,
  SOLAR_MOONS,
  SOLAR_PLANETS,
  SPACECRAFT_CATALOG,
  type MoonKey,
  type PlanetKey,
  type SpacecraftKey,
} from '../../data/celestialCatalog';
import { DEEP_SKY_OBJECTS } from '../../data/deepSkyCatalog';
import type { Locale } from '../../i18n/types';
import type { OrtiumMode, PickedBody, VaultStarDTO } from '../types';
import { CONSTELLATION_CENTROIDS } from './constellationCentroids';
import type { LabelCollisionFilter } from './labelCollision';
import {
  formatCometCallout,
  formatDeepSkyCallout,
  formatMoonCallout,
  formatPlanetCallout,
  formatSolCallout,
  formatSpacecraftCallout,
  formatStarCallout,
  formatVaultClassCallout,
} from './labelTextResolver';

const _pos = new THREE.Vector3();
const _proj = new THREE.Vector3();

export interface LabelUpdateParams {
  mode: OrtiumMode;
  selected: PickedBody | null;
  camera: THREE.PerspectiveCamera;
  width: number;
  height: number;
  getSolarPosition?: (id: 'sol' | PlanetKey, out: THREE.Vector3) => boolean;
  getMoonPosition?: (id: MoonKey, out: THREE.Vector3) => boolean;
  getCometPosition?: (out: THREE.Vector3) => boolean;
  getSpacecraftPosition?: (id: SpacecraftKey, out: THREE.Vector3) => boolean;
}

export type PlaceCalloutFn = (
  worldPos: THREE.Vector3,
  label: string,
  sub: string | undefined,
  active: boolean,
) => void;

export function projectObservatoryRealm(
  selected: PickedBody | null,
  locale: Locale,
  tryPlace: PlaceCalloutFn,
  constellationEls: HTMLDivElement[],
  showConstellations: boolean,
  camera: THREE.PerspectiveCamera,
  width: number,
  height: number,
  collision: LabelCollisionFilter,
): void {
  if (selected?.kind === 'observatory-star') {
    const st = OBSERVATORY_STARS.find((s) => s.id === selected.id);
    if (st) { _pos.set(...st.position); const [l, sub] = formatStarCallout(st, locale); tryPlace(_pos, l, sub, true); }
  } else if (selected?.kind === 'deep-sky') {
    const dso = DEEP_SKY_OBJECTS.find((d) => d.id === selected.id);
    if (dso) { _pos.set(...dso.position); const [l, sub] = formatDeepSkyCallout(dso, locale); tryPlace(_pos, l, sub, true); }
  }
  for (const dso of DEEP_SKY_OBJECTS) {
    if (selected?.kind === 'deep-sky' && selected.id === dso.id) continue;
    _pos.set(...dso.position);
    tryPlace(_pos, formatDeepSkyCallout(dso, locale)[0], undefined, false);
  }
  for (const star of OBSERVATORY_STARS) {
    if ((selected?.kind === 'observatory-star' && selected.id === star.id) || star.magnitude > 1.3) continue;
    _pos.set(...star.position);
    tryPlace(_pos, formatStarCallout(star, locale)[0], undefined, false);
  }
  if (!showConstellations) {
    for (const el of constellationEls) if (el.style.display !== 'none') el.style.display = 'none';
    return;
  }
  CONSTELLATION_CENTROIDS.forEach((c, i) => {
    _pos.set(...c.position);
    _proj.copy(_pos).project(camera);
    const el = constellationEls[i];
    const x = (_proj.x * 0.5 + 0.5) * width;
    const y = (-_proj.y * 0.5 + 0.5) * height;
    const w = (el.textContent?.length ?? c.name.length) * 8.5;
    const ok =
      _proj.z >= -1 &&
      _proj.z <= 1 &&
      x > 64 &&
      x < width - 64 &&
      y > 72 &&
      y < height - 96 &&
      collision.tryReserve(x - w * 0.5, y - 7, w, 14, false);
    if (ok) {
      el.style.display = 'block';
      el.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0) translate(-50%, -50%)`;
    } else if (el.style.display !== 'none') {
      el.style.display = 'none';
    }
  });
}

export function projectSolarRealm(params: LabelUpdateParams, locale: Locale, tryPlace: PlaceCalloutFn): void {
  const { selected, getSolarPosition, getMoonPosition, getCometPosition, getSpacecraftPosition } = params;
  if (!getSolarPosition) return;
  const activeMoon = selected?.kind === 'moon' ? SOLAR_MOONS.find((m) => m.id === selected.id) : undefined;
  const activeCraft = selected?.kind === 'spacecraft' ? SPACECRAFT_CATALOG.find((c) => c.id === selected.id) : undefined;
  const focusParent: PlanetKey | null =
    selected?.kind === 'planet' ? selected.id : activeMoon?.parent ?? activeCraft?.parentPlanet ?? null;

  if (activeCraft && getSpacecraftPosition?.(activeCraft.id, _pos)) {
    const [l, sub] = formatSpacecraftCallout(activeCraft, locale);
    tryPlace(_pos, l, sub, true);
  }
  if (activeMoon && getMoonPosition?.(activeMoon.id, _pos)) {
    const [l, sub] = formatMoonCallout(activeMoon, locale);
    tryPlace(_pos, l, sub, true);
  }
  if (selected?.kind === 'comet' && getCometPosition?.(_pos)) {
    const [l, sub] = formatCometCallout(HALLEY_COMET, locale);
    tryPlace(_pos, l, sub, true);
  }
  _pos.set(0, 0, 0);
  tryPlace(_pos, formatSolCallout(SOL_BODY, locale), undefined, selected?.kind === 'sol');
  for (const p of SOLAR_PLANETS) {
    if (getSolarPosition(p.id, _pos)) {
      const act = selected?.kind === 'planet' && selected.id === p.id;
      const [l, sub] = formatPlanetCallout(p, locale);
      tryPlace(_pos, l, act ? sub : undefined, act);
    }
  }
  for (const c of SPACECRAFT_CATALOG) {
    if (c.id !== activeCraft?.id && getSpacecraftPosition?.(c.id, _pos) && (!c.parentPlanet || focusParent === c.parentPlanet)) {
      tryPlace(_pos, formatSpacecraftCallout(c, locale)[0], undefined, false);
    }
  }
  if (selected?.kind !== 'comet' && getCometPosition?.(_pos)) {
    tryPlace(_pos, formatCometCallout(HALLEY_COMET, locale)[0], undefined, false);
  }
  if (focusParent && getMoonPosition) {
    for (const m of SOLAR_MOONS) {
      if (m.parent === focusParent && m.id !== activeMoon?.id && getMoonPosition(m.id, _pos)) {
        tryPlace(_pos, formatMoonCallout(m, locale)[0], undefined, false);
      }
    }
  }
}

export function projectVaultRealm(
  stars: VaultStarDTO[],
  selected: PickedBody | null,
  locale: Locale,
  tryPlace: PlaceCalloutFn,
): void {
  for (const s of stars) {
    _pos.set(s.x, s.y, s.z);
    const act = selected?.kind === 'vault-star' && selected.id === s.id;
    tryPlace(_pos, s.title, act ? formatVaultClassCallout(s.spectralClass, locale) : undefined, act);
  }
}
