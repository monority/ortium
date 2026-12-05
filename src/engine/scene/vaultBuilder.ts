import * as THREE from 'three';
import { SPECTRAL_CLASSES } from '../../data/celestialCatalog';
import { createVaultStarMaterial } from '../shaders/vaultStarShader';
import type { PickedBody, VaultStarDTO } from '../types';
import { buildLocalParallaxStars } from './localStarfieldBuilder';
import { buildVaultFilaments } from './vaultFilamentsBuilder';
import { createVaultFocusRig } from './vaultFocusRig';

export interface VaultLayer {
  group: THREE.Group;
  pickProxies: THREE.Mesh[];
  setStars: (stars: VaultStarDTO[]) => void;
  setSelectedId: (id: string | null) => void;
  triggerResonancePulse: (id: string) => void;
  getStarPosition: (id: string, out: THREE.Vector3) => boolean;
  update: (dt: number, elapsed: number, pixelRatio: number) => void;
  dispose: () => void;
}

export function buildVaultLayer(pixelRatio: number, isSoftwareGl: boolean): VaultLayer {
  const group = new THREE.Group();
  const proxyGeo = new THREE.SphereGeometry(1, 10, 8);
  const proxyMat = new THREE.MeshBasicMaterial({ visible: false });
  const material = createVaultStarMaterial(pixelRatio);

  const localStars = buildLocalParallaxStars(pixelRatio, isSoftwareGl, isSoftwareGl ? 240 : 720);
  const focusRig = createVaultFocusRig(isSoftwareGl);
  group.add(localStars.points, focusRig.group);

  let points: THREE.Points | null = null;
  let filaments: THREE.LineSegments | null = null;
  let pickProxies: THREE.Mesh[] = [];
  let starsList: VaultStarDTO[] = [];
  let selectedId: string | null = null;
  const activePulses = new Map<string, number>();

  const clearProxies = () => {
    for (const proxy of pickProxies) group.remove(proxy);
    pickProxies = [];
  };

  const disposeFilaments = () => {
    if (!filaments) return;
    group.remove(filaments);
    filaments.geometry.dispose();
    (filaments.material as THREE.Material).dispose();
    filaments = null;
  };

  const syncSelectionAndPulses = () => {
    focusRig.syncFocus(selectedId ? starsList.find((s) => s.id === selectedId) : undefined);
    if (!points) return;
    const selAttr = points.geometry.getAttribute('aSelected') as THREE.BufferAttribute | undefined;
    const pulseAttr = points.geometry.getAttribute('aPulse') as THREE.BufferAttribute | undefined;
    if (!selAttr || !pulseAttr) return;

    for (let i = 0; i < starsList.length; i += 1) {
      const id = starsList[i].id;
      selAttr.setX(i, id === selectedId ? 1 : 0);
      pulseAttr.setX(i, activePulses.get(id) ?? 0);
    }
    selAttr.needsUpdate = true;
    pulseAttr.needsUpdate = true;
  };

  const setStars = (stars: VaultStarDTO[]) => {
    starsList = stars;
    clearProxies();
    disposeFilaments();
    if (points) {
      group.remove(points);
      points.geometry.dispose();
      points = null;
    }

    const count = stars.length;
    if (count === 0) {
      focusRig.syncFocus(undefined);
      return;
    }

    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const luminosities = new Float32Array(count);
    const selectedArr = new Float32Array(count);
    const pulsesArr = new Float32Array(count);

    stars.forEach((star, idx) => {
      const spec = SPECTRAL_CLASSES[star.spectralClass] ?? SPECTRAL_CLASSES.G;
      const i3 = idx * 3;
      positions[i3] = star.x;
      positions[i3 + 1] = star.y;
      positions[i3 + 2] = star.z;
      colors[i3] = spec.rgb[0];
      colors[i3 + 1] = spec.rgb[1];
      colors[i3 + 2] = spec.rgb[2];
      luminosities[idx] = star.luminosity;
      selectedArr[idx] = star.id === selectedId ? 1 : 0;
      pulsesArr[idx] = activePulses.get(star.id) ?? 0;

      const proxy = new THREE.Mesh(proxyGeo, proxyMat);
      proxy.position.set(star.x, star.y, star.z);
      proxy.scale.setScalar(6.5);
      proxy.layers.set(1);
      proxy.userData = {
        picked: { kind: 'vault-star', id: star.id } satisfies PickedBody,
        label: `${star.title} · Class ${star.spectralClass}`,
      };
      group.add(proxy);
      pickProxies.push(proxy);
    });

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aLuminosity', new THREE.BufferAttribute(luminosities, 1));
    geo.setAttribute('aSelected', new THREE.BufferAttribute(selectedArr, 1));
    geo.setAttribute('aPulse', new THREE.BufferAttribute(pulsesArr, 1));

    points = new THREE.Points(geo, material);
    points.frustumCulled = false;
    group.add(points);

    filaments = buildVaultFilaments(stars);
    if (filaments) group.add(filaments);
    focusRig.syncFocus(selectedId ? starsList.find((s) => s.id === selectedId) : undefined);
  };

  return {
    group,
    get pickProxies() { return pickProxies; },
    setStars,
    setSelectedId(id) {
      selectedId = id;
      syncSelectionAndPulses();
    },
    triggerResonancePulse(id) {
      activePulses.set(id, 1.0);
      focusRig.triggerWave(starsList.find((s) => s.id === id));
      syncSelectionAndPulses();
    },
    getStarPosition(id, out) {
      const found = starsList.find((s) => s.id === id);
      if (!found) return false;
      out.set(found.x, found.y, found.z);
      return true;
    },
    update(dt, elapsed, nextPixelRatio) {
      material.uniforms.uTime.value = elapsed;
      material.uniforms.uPixelRatio.value = nextPixelRatio;
      localStars.update(elapsed, nextPixelRatio);
      focusRig.update(dt, elapsed);
      if (activePulses.size > 0) {
        for (const [id, val] of activePulses.entries()) {
          const next = val - dt * 0.85;
          if (next <= 0) activePulses.delete(id);
          else activePulses.set(id, next);
        }
        syncSelectionAndPulses();
      }
    },
    dispose() {
      clearProxies();
      disposeFilaments();
      if (points) { points.geometry.dispose(); points = null; }
      localStars.dispose();
      focusRig.dispose();
      proxyGeo.dispose();
      proxyMat.dispose();
      material.dispose();
    },
  };
}
