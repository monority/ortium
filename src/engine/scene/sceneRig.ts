import * as THREE from 'three';
import type { MoonKey, PlanetKey, SpacecraftKey } from '../../data/celestialCatalog';
import { resolveBodyFocus, type FocusResolution } from '../targetFocusResolver';
import type { OrtiumMode, ObservatoryFilter, PickedBody, VaultStarDTO } from '../types';
import { createCosmicBackdropLayer } from './observatory/cosmicBackdropBuilder';
import { buildSolarSystemLayer, type SolarSystemLayer } from './solar/solarSystemBuilder';
import { buildObservatoryLayer, type ObservatoryLayer } from './observatory/starfieldBuilder';
import { buildVaultLayer, type VaultLayer } from './vault/vaultBuilder';

const _targetPos = new THREE.Vector3();
const _prevFollowPos = new THREE.Vector3();
const _followDelta = new THREE.Vector3();

export interface SceneRig {
  readonly scene: THREE.Scene;
  readonly observatory: ObservatoryLayer;
  readonly vault: VaultLayer;
  getSolarPosition: (id: 'sol' | PlanetKey, out: THREE.Vector3) => boolean;
  getMoonPosition: (id: MoonKey, out: THREE.Vector3) => boolean;
  getCometPosition: (out: THREE.Vector3) => boolean;
  getSpacecraftPosition: (id: SpacecraftKey, out: THREE.Vector3) => boolean;
  getActiveProxies: (mode: OrtiumMode) => THREE.Object3D[];
  getActiveGroup: (mode: OrtiumMode) => THREE.Group;
  applyModeVisibility: (mode: OrtiumMode) => void;
  setHoverTarget: (picked: PickedBody | null, selected: PickedBody | null) => void;
  syncHighlights: (selected: PickedBody | null) => void;
  setVaultStars: (stars: VaultStarDTO[]) => void;
  setConstellationsVisible: (visible: boolean) => void;
  setCelestialGridVisible: (visible: boolean) => void;
  setObservatoryFilter: (filter: ObservatoryFilter) => void;
  setMeteorsEnabled: (enabled: boolean) => void;
  setOrbitsVisible: (visible: boolean) => void;
  setOrbitalMotion: (running: boolean) => void;
  setTimeScale: (scale: number) => void;
  applyEphemerisAngles: (angles: Record<PlanetKey, number>) => void;
  triggerVaultPulse: (starId: string) => void;
  resolveFocus: (body: PickedBody, outPos: THREE.Vector3) => FocusResolution;
  resetFollow: () => void;
  armFollow: (pos: THREE.Vector3) => void;
  updateLayers: (
    mode: OrtiumMode,
    selected: PickedBody | null,
    dt: number,
    elapsed: number,
    pixelRatio: number,
    cameraPos: THREE.Vector3,
    onFollowDelta: (targetPos: THREE.Vector3, delta: THREE.Vector3) => void,
  ) => void;
  dispose: () => void;
}

function isObsPick(picked: PickedBody | null): boolean {
  return picked !== null && (picked.kind === 'observatory-star' || picked.kind === 'deep-sky');
}

export function createSceneRig(
  getEnvMap: () => THREE.Texture,
  pixelRatio: number,
  maxAnisotropy: number,
  isSoftwareGl: boolean,
): SceneRig {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x010204);

  const backdrop = createCosmicBackdropLayer(pixelRatio, isSoftwareGl);
  const observatory = buildObservatoryLayer(pixelRatio, maxAnisotropy, isSoftwareGl);
  const vault = buildVaultLayer(pixelRatio, isSoftwareGl);
  scene.add(backdrop.group, observatory.observatoryGroup, vault.group);

  let solarSystem: SolarSystemLayer | null = null;
  let orbitsVisible = true;
  let orbitalMotion = true;
  let timeScale = 1;
  let hoveredObsId: string | null = null;
  let hasPrevFollow = false;

  const ensureSolarSystem = (): SolarSystemLayer => {
    if (!solarSystem) {
      if (!scene.environment) scene.environment = getEnvMap();
      solarSystem = buildSolarSystemLayer(maxAnisotropy, isSoftwareGl);
      solarSystem.setOrbitsVisible(orbitsVisible);
      solarSystem.setOrbitalMotion(orbitalMotion);
      solarSystem.setTimeScale(timeScale);
      scene.add(solarSystem.group);
    }
    return solarSystem;
  };

  const syncHighlights = (selected: PickedBody | null) => {
    observatory.setHighlightTargets(hoveredObsId, isObsPick(selected) ? selected!.id : null);
    vault.setSelectedId(selected?.kind === 'vault-star' ? selected.id : null);
  };

  return {
    scene,
    observatory,
    vault,
    getSolarPosition: (id, out) => solarSystem?.getBodyPosition(id, out) ?? false,
    getMoonPosition: (id, out) => solarSystem?.getMoonPosition(id, out) ?? false,
    getCometPosition: (out) => solarSystem?.getCometPosition(out) ?? false,
    getSpacecraftPosition: (id, out) => solarSystem?.getSpacecraftPosition(id, out) ?? false,
    getActiveProxies: (mode) => {
      if (mode === 'observatory') return observatory.pickProxies;
      if (mode === 'system') return solarSystem?.pickProxies ?? [];
      return vault.pickProxies;
    },
    getActiveGroup: (mode) => {
      if (mode === 'observatory') return observatory.observatoryGroup;
      if (mode === 'system') return ensureSolarSystem().group;
      return vault.group;
    },
    applyModeVisibility: (mode) => {
      if (mode === 'system') ensureSolarSystem();
      observatory.observatoryGroup.visible = mode === 'observatory';
      if (solarSystem) solarSystem.group.visible = mode === 'system';
      vault.group.visible = mode === 'vault';
    },
    setHoverTarget: (picked, selected) => {
      hoveredObsId = isObsPick(picked) ? picked!.id : null;
      syncHighlights(selected);
    },
    syncHighlights,
    setVaultStars: (stars) => vault.setStars(stars),
    setConstellationsVisible: (visible) => observatory.setConstellationsVisible(visible),
    setCelestialGridVisible: (visible) => observatory.setCelestialGridVisible(visible),
    setObservatoryFilter: (filter) => { backdrop.setFilter(filter); observatory.setFilter(filter); },
    setMeteorsEnabled: (enabled) => observatory.setMeteorsEnabled(enabled),
    setOrbitsVisible: (visible) => { orbitsVisible = visible; solarSystem?.setOrbitsVisible(visible); },
    setOrbitalMotion: (running) => { orbitalMotion = running; solarSystem?.setOrbitalMotion(running); },
    setTimeScale: (scale) => { timeScale = scale; solarSystem?.setTimeScale(scale); },
    applyEphemerisAngles: (angles) => { ensureSolarSystem().applyEphemerisAngles(angles); hasPrevFollow = false; },
    triggerVaultPulse: (starId) => vault.triggerResonancePulse(starId),
    resolveFocus: (body, outPos) =>
      resolveBodyFocus({ body, outPos, observatory, vault, ensureSolarSystem }),
    resetFollow: () => { hasPrevFollow = false; hoveredObsId = null; },
    armFollow: (pos) => { _prevFollowPos.copy(pos); hasPrevFollow = true; },
    updateLayers: (mode, selected, dt, elapsed, ratio, cameraPos, onFollowDelta) => {
      backdrop.update(dt, elapsed, mode, ratio, cameraPos);
      if (mode === 'observatory') observatory.update(dt, elapsed, ratio);
      if (mode === 'system' && solarSystem) {
        solarSystem.update(dt, elapsed);
        const hasFollowPos =
          (selected?.kind === 'planet' && solarSystem.getBodyPosition(selected.id, _targetPos)) ||
          (selected?.kind === 'moon' && solarSystem.getMoonPosition(selected.id, _targetPos)) ||
          (selected?.kind === 'comet' && solarSystem.getCometPosition(_targetPos)) ||
          (selected?.kind === 'spacecraft' && solarSystem.getSpacecraftPosition(selected.id, _targetPos));
        if (hasFollowPos) {
          if (hasPrevFollow) {
            _followDelta.subVectors(_targetPos, _prevFollowPos);
            onFollowDelta(_targetPos, _followDelta);
          }
          _prevFollowPos.copy(_targetPos);
          hasPrevFollow = true;
        }
      }
      if (mode === 'vault') vault.update(dt, elapsed, ratio);
    },
    dispose: () => {
      backdrop.dispose();
      observatory.dispose();
      solarSystem?.dispose();
      vault.dispose();
    },
  };
}
