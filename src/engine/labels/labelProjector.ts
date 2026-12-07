import * as THREE from 'three';
import type { Locale } from '../../i18n/types';
import type { VaultStarDTO } from '../types';
import { CONSTELLATION_CENTROIDS } from './constellationCentroids';
import { createLabelCollisionFilter } from './labelCollision';
import { formatConstellationCallout } from './labelTextResolver';
import {
  projectObservatoryRealm,
  projectSolarRealm,
  projectVaultRealm,
  type LabelUpdateParams,
  type PlaceCalloutFn,
} from './realmLabelProjectors';

const _proj = new THREE.Vector3();
const CAM_INDICES = [0, 5, 10, 12, 13, 14] as const;

export type { LabelUpdateParams };

export interface LabelProjector {
  setVisible: (visible: boolean) => void;
  setConstellationsVisible: (visible: boolean) => void;
  setVaultStars: (stars: VaultStarDTO[]) => void;
  setLocale: (locale: Locale) => void;
  markDirty: () => void;
  update: (params: LabelUpdateParams) => void;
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
  let locale: Locale = 'en';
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
      const root = document.createElement('div'); root.className = 'mr-callout'; root.style.display = 'none';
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
    for (let i = start; i < pool.length; i += 1) {
      if (pool[i].root.style.display !== 'none') pool[i].root.style.display = 'none';
    }
  };
  const hideConstellations = () => {
    for (const el of constellationEls) if (el.style.display !== 'none') el.style.display = 'none';
  };

  const place = (
    slot: number, worldPos: THREE.Vector3, label: string, sublabel: string | undefined, active: boolean,
    camera: THREE.PerspectiveCamera, width: number, height: number, showLabel: boolean,
  ): boolean => {
    _proj.copy(worldPos).project(camera);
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
    setLocale(next) {
      if (locale === next) return;
      locale = next;
      CONSTELLATION_CENTROIDS.forEach((c, i) => { constellationEls[i].textContent = formatConstellationCallout(c.name, locale); });
      dirty = true;
    },
    markDirty() { dirty = true; },
    update(params) {
      const { mode, selected, camera, width, height } = params;
      if (width <= 0 || height <= 0) return;
      const now = performance.now();
      if (!dirty && !hasCameraChanged(camera, camCache) && !(mode === 'system' && now - lastUpdateMs >= 40)) return;
      dirty = false;
      lastUpdateMs = now;
      reticle.style.display = 'none';
      collision.reset();

      let slot = 0;
      const tryPlace: PlaceCalloutFn = (worldPos, label, sub, active) => {
        if (place(slot, worldPos, label, sub, active, camera, width, height, visible)) slot += 1;
      };

      if (mode === 'observatory') {
        projectObservatoryRealm(selected, locale, tryPlace, constellationEls, visible && constellationsVisible && !selected, camera, width, height, collision);
      } else {
        hideConstellations();
        if (mode === 'system') projectSolarRealm(params, locale, tryPlace);
        else projectVaultRealm(topVaultStars, selected, locale, tryPlace);
      }
      hideFrom(slot);
    },
    dispose() {
      reticle.remove();
      for (const el of constellationEls) el.remove();
      for (const c of pool) c.root.remove();
      pool.length = 0;
    },
  };
}
