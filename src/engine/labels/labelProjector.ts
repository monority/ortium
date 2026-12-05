import * as THREE from 'three';
import {
  HALLEY_COMET, OBSERVATORY_STARS, SOL_BODY, SOLAR_MOONS, SOLAR_PLANETS, SPACECRAFT_CATALOG,
  type MoonKey, type PlanetKey, type SpacecraftKey,
} from '../../data/celestialCatalog';
import { DEEP_SKY_OBJECTS } from '../../data/deepSkyCatalog';
import type { OrtiumMode, PickedBody, VaultStarDTO } from '../types';
import { CONSTELLATION_CENTROIDS } from './constellationCentroids';
import { createLabelCollisionFilter } from './labelCollision';

const _pos = new THREE.Vector3();
const _proj = new THREE.Vector3();
const CAM_INDICES = [0, 5, 10, 12, 13, 14] as const;

export interface LabelProjector {
  setVisible: (visible: boolean) => void;
  setConstellationsVisible: (visible: boolean) => void;
  setVaultStars: (stars: VaultStarDTO[]) => void;
  markDirty: () => void;
  update: (params: {
    mode: OrtiumMode;
    selected: PickedBody | null;
    camera: THREE.PerspectiveCamera;
    width: number;
    height: number;
    getSolarPosition?: (id: 'sol' | PlanetKey, out: THREE.Vector3) => boolean;
    getMoonPosition?: (id: MoonKey, out: THREE.Vector3) => boolean;
    getCometPosition?: (out: THREE.Vector3) => boolean;
    getSpacecraftPosition?: (id: SpacecraftKey, out: THREE.Vector3) => boolean;
  }) => void;
  dispose: () => void;
}

function hasCameraChanged(camera: THREE.PerspectiveCamera, cache: Float64Array): boolean {
  const e = camera.matrixWorldInverse.elements;
  let changed = false;
  for (let i = 0; i < CAM_INDICES.length; i += 1) {
    const val = e[CAM_INDICES[i]];
    if (Math.abs(val - cache[i]) > 1e-4) changed = true;
    cache[i] = val;
  }
  return changed;
}

export function createLabelProjector(overlayEl: HTMLElement): LabelProjector {
  const pool: Array<{ root: HTMLDivElement; title: HTMLSpanElement; sub: HTMLSpanElement }> = [];
  const collision = createLabelCollisionFilter();
  const camCache = new Float64Array(CAM_INDICES.length).fill(Number.NaN);

  const constellationEls: HTMLDivElement[] = CONSTELLATION_CENTROIDS.map((c) => {
    const el = document.createElement('div');
    el.className = 'mr-constellation-label';
    el.textContent = c.name;
    el.style.display = 'none';
    overlayEl.appendChild(el);
    return el;
  });

  let visible = true;
  let constellationsVisible = true;
  let dirty = true;
  let lastUpdateMs = 0;
  let topVaultStars: VaultStarDTO[] = [];

  const reticle = document.createElement('div');
  reticle.className = 'mr-reticle';
  reticle.style.display = 'none';
  for (const corner of ['tl', 'tr', 'bl', 'br']) {
    const span = document.createElement('span');
    span.className = `mr-reticle__${corner}`;
    reticle.appendChild(span);
  }
  overlayEl.appendChild(reticle);

  const ensureCallout = (index: number) => {
    while (pool.length <= index) {
      const root = document.createElement('div');
      root.className = 'mr-callout';
      root.style.display = 'none';
      const tick = document.createElement('span'); tick.className = 'mr-callout__tick';
      const title = document.createElement('span'); title.className = 'mr-callout__name';
      const sub = document.createElement('span'); sub.className = 'mr-callout__sub';
      root.append(tick, title, sub);
      overlayEl.appendChild(root);
      pool.push({ root, title, sub });
    }
    return pool[index];
  };

  const hideFrom = (start: number) => {
    for (let i = start; i < pool.length; i += 1) if (pool[i].root.style.display !== 'none') pool[i].root.style.display = 'none';
  };
  const hideConstellations = () => {
    for (const el of constellationEls) if (el.style.display !== 'none') el.style.display = 'none';
  };

  const place = (
    slot: number, label: string, sublabel: string | undefined, active: boolean,
    camera: THREE.PerspectiveCamera, width: number, height: number, showLabel: boolean,
  ): boolean => {
    _proj.copy(_pos).project(camera);
    if (_proj.z < -1 || _proj.z > 1) return false;
    const x = (_proj.x * 0.5 + 0.5) * width;
    const y = (-_proj.y * 0.5 + 0.5) * height;
    if (x < 40 || x > width - 40 || y < 68 || y > height - 88) return false;

    if (active) {
      reticle.style.display = 'block';
      reticle.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0) translate(-50%, -50%)`;
    }
    if (!showLabel) return false;

    const lx = Math.round(x + 14);
    const ly = Math.round(y - 7);
    const approxW = 18 + (label.length + (sublabel ? sublabel.length + 2 : 0)) * 7.2;
    if (!collision.tryReserve(lx, ly, approxW, 18, active)) return false;

    const chip = ensureCallout(slot);
    chip.root.style.display = 'inline-flex';
    chip.root.style.transform = `translate3d(${lx}px, ${ly}px, 0)`;
    if (active) chip.root.dataset.active = 'true'; else delete chip.root.dataset.active;
    if (chip.title.textContent !== label) chip.title.textContent = label;
    const nextSub = sublabel ?? '';
    if (chip.sub.textContent !== nextSub) chip.sub.textContent = nextSub;
    chip.sub.style.display = nextSub ? 'inline' : 'none';
    return true;
  };

  return {
    setVisible(next) { visible = next; dirty = true; if (!next) { hideFrom(0); hideConstellations(); } },
    setConstellationsVisible(next) { constellationsVisible = next; dirty = true; if (!next) hideConstellations(); },
    setVaultStars(stars) { topVaultStars = [...stars].sort((a, b) => b.luminosity - a.luminosity).slice(0, 8); dirty = true; },
    markDirty() { dirty = true; },
    update({ mode, selected, camera, width, height, getSolarPosition, getMoonPosition, getCometPosition, getSpacecraftPosition }) {
      if (width <= 0 || height <= 0) return;
      const now = performance.now();
      if (!dirty && !hasCameraChanged(camera, camCache) && !(mode === 'system' && now - lastUpdateMs >= 40)) return;
      dirty = false; lastUpdateMs = now;
      reticle.style.display = 'none';
      collision.reset();

      let slot = 0;
      const tryPlace = (label: string, sub: string | undefined, active: boolean) => {
        if (place(slot, label, sub, active, camera, width, height, visible)) slot += 1;
      };

      if (mode === 'observatory') {
        if (selected?.kind === 'observatory-star') {
          const st = OBSERVATORY_STARS.find((s) => s.id === selected.id);
          if (st) { _pos.set(...st.position); tryPlace(st.name, st.constellation, true); }
        } else if (selected?.kind === 'deep-sky') {
          const dso = DEEP_SKY_OBJECTS.find((d) => d.id === selected.id);
          if (dso) { _pos.set(...dso.position); tryPlace(`${dso.messier} ${dso.name}`, dso.constellation, true); }
        }
        for (const dso of DEEP_SKY_OBJECTS) {
          if (selected?.kind === 'deep-sky' && selected.id === dso.id) continue;
          _pos.set(...dso.position); tryPlace(`${dso.messier} ${dso.name}`, undefined, false);
        }
        for (const star of OBSERVATORY_STARS) {
          if ((selected?.kind === 'observatory-star' && selected.id === star.id) || star.magnitude > 1.3) continue;
          _pos.set(...star.position); tryPlace(star.name, undefined, false);
        }
        if (visible && constellationsVisible && !selected) {
          CONSTELLATION_CENTROIDS.forEach((c, i) => {
            _pos.set(...c.position); _proj.copy(_pos).project(camera);
            const el = constellationEls[i];
            const x = (_proj.x * 0.5 + 0.5) * width;
            const y = (-_proj.y * 0.5 + 0.5) * height;
            const w = c.name.length * 8.5;
            const ok = _proj.z >= -1 && _proj.z <= 1 && x > 64 && x < width - 64 && y > 72 && y < height - 96 && collision.tryReserve(x - w * 0.5, y - 7, w, 14, false);
            if (ok) { el.style.display = 'block'; el.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0) translate(-50%, -50%)`; }
            else if (el.style.display !== 'none') el.style.display = 'none';
          });
        } else hideConstellations();
      } else {
        hideConstellations();
        if (mode === 'system' && getSolarPosition) {
          const activeMoon = selected?.kind === 'moon' ? SOLAR_MOONS.find((m) => m.id === selected.id) : undefined;
          const activeCraft = selected?.kind === 'spacecraft' ? SPACECRAFT_CATALOG.find((c) => c.id === selected.id) : undefined;
          const focusParent: PlanetKey | null = selected?.kind === 'planet' ? selected.id : activeMoon?.parent ?? activeCraft?.parentPlanet ?? null;
          if (activeCraft && getSpacecraftPosition?.(activeCraft.id, _pos)) tryPlace(activeCraft.name, activeCraft.orbitLabel, true);
          if (activeMoon && getMoonPosition?.(activeMoon.id, _pos)) tryPlace(activeMoon.name, activeMoon.orbitalPeriod, true);
          if (selected?.kind === 'comet' && getCometPosition?.(_pos)) tryPlace(HALLEY_COMET.name, HALLEY_COMET.orbitalPeriod, true);
          _pos.set(0, 0, 0); tryPlace(SOL_BODY.name, undefined, selected?.kind === 'sol');
          for (const planet of SOLAR_PLANETS) {
            if (getSolarPosition(planet.id, _pos)) {
              const active = selected?.kind === 'planet' && selected.id === planet.id;
              tryPlace(planet.name, active ? planet.distanceAu : undefined, active);
            }
          }
          for (const craft of SPACECRAFT_CATALOG) {
            if (craft.id !== activeCraft?.id && getSpacecraftPosition?.(craft.id, _pos)) {
              if (!craft.parentPlanet || focusParent === craft.parentPlanet) tryPlace(craft.name, undefined, false);
            }
          }
          if (selected?.kind !== 'comet' && getCometPosition?.(_pos)) tryPlace(HALLEY_COMET.name, undefined, false);
          if (focusParent && getMoonPosition) {
            for (const moon of SOLAR_MOONS) {
              if (moon.parent === focusParent && moon.id !== activeMoon?.id && getMoonPosition(moon.id, _pos)) tryPlace(moon.name, undefined, false);
            }
          }
        } else if (mode === 'vault') {
          for (const star of topVaultStars) {
            _pos.set(star.x, star.y, star.z);
            const active = selected?.kind === 'vault-star' && selected.id === star.id;
            tryPlace(star.title, active ? `Class ${star.spectralClass}` : undefined, active);
          }
        }
      }
      hideFrom(slot);
    },
    dispose() {
      reticle.remove();
      for (const el of constellationEls) el.remove();
      for (const chip of pool) chip.root.remove();
      pool.length = 0;
    },
  };
}
