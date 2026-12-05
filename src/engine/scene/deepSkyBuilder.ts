import * as THREE from 'three';
import { DEEP_SKY_OBJECTS, type DeepSkyObject } from '../../data/deepSkyCatalog';
import { createBlackHoleMaterial } from '../shaders/blackHoleShader';
import { createSlimPulsarBeamMaterial } from '../shaders/messierPhenomenaShader';
import type { ObservatoryFilter, PickedBody } from '../types';
import { buildAndromeda3D, type Andromeda3DRuntime } from './andromeda3dBuilder';
import {
  createClusterDustStars,
  createEmbeddedStars,
  createGlobularSwarm,
  PLEIADES_STARS,
  TRAPEZIUM_STARS,
} from './deepSkyClusters';
import {
  buildOrionM42Points,
  buildPleiadesM45Points,
  type ParticleSculptureRuntime,
} from './nebulaEmissionSculptors';
import { buildCrabM1Points, buildRingM57Points } from './nebulaRemnantSculptors';

const FILTER_INDEX: Record<ObservatoryFilter, number> = {
  optical: 0,
  infrared: 1,
  'h-alpha': 2,
};

export function buildDeepSkyLayer(
  pixelRatio: number,
  _maxAnisotropy: number,
  isSoftwareGl = false,
) {
  const group = new THREE.Group();
  const objMap = new Map<string, DeepSkyObject>();
  const pickProxies: THREE.Mesh[] = [];
  const timedMats: THREE.ShaderMaterial[] = [];
  const ratioMats: THREE.ShaderMaterial[] = [];
  const filterMats: THREE.ShaderMaterial[] = [];
  const extraGeos: THREE.BufferGeometry[] = [];
  const extraMats: THREE.Material[] = [];
  const pulsarPivots: THREE.Group[] = [];
  const sculptRuntimes: Array<ParticleSculptureRuntime | Andromeda3DRuntime> = [];

  const proxyGeo = new THREE.SphereGeometry(1, 12, 10);
  const proxyMat = new THREE.MeshBasicMaterial({ visible: false });

  for (const obj of DEEP_SKY_OBJECTS) {
    objMap.set(obj.id, obj);
    const anchor = new THREE.Group();
    anchor.position.set(...obj.position);

    if (obj.kind === 'nebula') {
      const m42 = buildOrionM42Points(obj.visualRadius, pixelRatio, isSoftwareGl);
      const trap = createEmbeddedStars(TRAPEZIUM_STARS, pixelRatio);
      const nursery = createClusterDustStars(obj.visualRadius * 0.56, 64, 4211, pixelRatio, false);
      sculptRuntimes.push(m42);
      extraGeos.push(trap.geometry, nursery.geometry);
      timedMats.push(trap.material as THREE.ShaderMaterial);
      ratioMats.push(trap.material as THREE.ShaderMaterial, nursery.material as THREE.ShaderMaterial);
      extraMats.push(trap.material as THREE.Material, nursery.material as THREE.Material);
      anchor.add(m42.group, trap, nursery);
    } else if (obj.kind === 'cluster') {
      const m45 = buildPleiadesM45Points(obj.visualRadius, pixelRatio, isSoftwareGl);
      const sisters = createEmbeddedStars(PLEIADES_STARS, pixelRatio);
      const members = createClusterDustStars(obj.visualRadius * 0.68, 76, 4591, pixelRatio, true);
      sculptRuntimes.push(m45);
      extraGeos.push(sisters.geometry, members.geometry);
      timedMats.push(sisters.material as THREE.ShaderMaterial);
      ratioMats.push(sisters.material as THREE.ShaderMaterial, members.material as THREE.ShaderMaterial);
      extraMats.push(sisters.material as THREE.Material, members.material as THREE.Material);
      anchor.add(m45.group, sisters, members);
    } else if (obj.kind === 'pulsar-remnant') {
      const m1 = buildCrabM1Points(obj.visualRadius, pixelRatio, isSoftwareGl);
      sculptRuntimes.push(m1);
      const beamLen = obj.visualRadius * 0.72;
      const beamGeo = new THREE.PlaneGeometry(0.68, beamLen);
      beamGeo.translate(0, beamLen * 0.5, 0);
      const beamMat = createSlimPulsarBeamMaterial();
      extraGeos.push(beamGeo); extraMats.push(beamMat); timedMats.push(beamMat);
      const pulsarPivot = new THREE.Group();
      pulsarPivot.rotation.set(0.42, 0.25, 0.58);
      for (const flip of [0, Math.PI]) {
        for (const twist of [0, Math.PI / 2]) {
          const b = new THREE.Mesh(beamGeo, beamMat);
          b.rotation.set(flip, twist, 0);
          pulsarPivot.add(b);
        }
      }
      pulsarPivots.push(pulsarPivot);
      const pulsarStar = createEmbeddedStars(
        [{ pos: [0, 0, 0], size: 2.4, brightness: 1.0, spike: 0.50, rgb: [0.84, 0.96, 1.0] }],
        pixelRatio,
      );
      extraGeos.push(pulsarStar.geometry); extraMats.push(pulsarStar.material as THREE.Material);
      timedMats.push(pulsarStar.material as THREE.ShaderMaterial); ratioMats.push(pulsarStar.material as THREE.ShaderMaterial);
      anchor.add(m1.group, pulsarPivot, pulsarStar);
    } else if (obj.kind === 'planetary-nebula') {
      const m57 = buildRingM57Points(obj.visualRadius, pixelRatio, isSoftwareGl);
      sculptRuntimes.push(m57);
      const dwarf = createEmbeddedStars(
        [{ pos: [0, 0, 0], size: 2.0, brightness: 0.95, spike: 0.28, rgb: [0.82, 0.94, 1.0] }],
        pixelRatio,
      );
      extraGeos.push(dwarf.geometry); extraMats.push(dwarf.material as THREE.Material);
      timedMats.push(dwarf.material as THREE.ShaderMaterial); ratioMats.push(dwarf.material as THREE.ShaderMaterial);
      anchor.add(m57.group, dwarf);
    } else if (obj.kind === 'black-hole') {
      const bhGeo = new THREE.SphereGeometry(obj.visualRadius, 24, 18);
      const bhMat = createBlackHoleMaterial(obj.visualRadius, isSoftwareGl);
      extraGeos.push(bhGeo); extraMats.push(bhMat); timedMats.push(bhMat); filterMats.push(bhMat);
      const bhMesh = new THREE.Mesh(bhGeo, bhMat);
      bhMesh.renderOrder = -1;
      const sStars = createClusterDustStars(obj.visualRadius * 0.95, 48, 1745, pixelRatio, false);
      extraGeos.push(sStars.geometry); extraMats.push(sStars.material as THREE.Material);
      ratioMats.push(sStars.material as THREE.ShaderMaterial);
      anchor.add(bhMesh, sStars);
    } else if (obj.kind === 'galaxy') {
      const m31 = buildAndromeda3D(obj.visualRadius, pixelRatio, isSoftwareGl);
      sculptRuntimes.push(m31);
      anchor.add(m31.group);
    } else {
      // Pure 3D King-profile globular cluster (zero 2D core billboard)
      const swarm = createGlobularSwarm(obj.visualRadius * 0.92, isSoftwareGl ? 1400 : 3600, pixelRatio);
      extraGeos.push(swarm.geometry); ratioMats.push(swarm.material as THREE.ShaderMaterial);
      extraMats.push(swarm.material as THREE.Material);
      anchor.add(swarm);
    }

    const proxy = new THREE.Mesh(proxyGeo, proxyMat);
    proxy.scale.setScalar(obj.visualRadius * 0.78);
    proxy.layers.set(1);
    proxy.userData = {
      picked: { kind: 'deep-sky', id: obj.id } satisfies PickedBody,
      label: `${obj.messier} · ${obj.name}`,
    };
    anchor.add(proxy);
    pickProxies.push(proxy);
    group.add(anchor);
  }

  return {
    group,
    pickProxies,
    getPosition(id: string, out: THREE.Vector3) {
      const obj = objMap.get(id);
      if (!obj) return false;
      out.set(...obj.position);
      return true;
    },
    getCameraDistance(id: string) {
      return objMap.get(id)?.cameraDistance ?? 26;
    },
    setFilter(filter: ObservatoryFilter) {
      const idx = FILTER_INDEX[filter];
      for (const m of filterMats) m.uniforms.uFilter.value = idx;
      for (const s of sculptRuntimes) s.setFilter(idx);
    },
    update(dt: number, elapsed: number, nextPixelRatio: number) {
      for (const mat of timedMats) mat.uniforms.uTime.value = elapsed;
      for (const mat of ratioMats) mat.uniforms.uPixelRatio.value = nextPixelRatio;
      for (const p of pulsarPivots) p.rotation.y += dt * 1.45;
      for (const s of sculptRuntimes) s.update(dt, elapsed, nextPixelRatio);
    },
    dispose() {
      proxyGeo.dispose();
      proxyMat.dispose();
      for (const g of extraGeos) g.dispose();
      for (const m of extraMats) m.dispose();
      for (const s of sculptRuntimes) s.dispose();
    },
  };
}
