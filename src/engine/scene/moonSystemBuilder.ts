import * as THREE from 'three';
import { getMoonsForPlanet, type MoonKey, type PlanetSpec } from '../../data/celestialCatalog';
import { createAtmosphereMaterial, createFrontAtmosphereHazeMaterial } from '../shaders/atmosphereShader';
import { applyMoonEclipsePatch, type MoonEclipseUniforms } from '../shaders/moonEclipsePatch';
import { createProceduralMoonTexture, type ProceduralMoonKind } from '../textures/moonSurfaceTextures';
import { loadPlanetPhotoTexture } from '../textures/planetAssetLoader';
import { derivePlanetSurfaceMapsAsync } from '../textures/planetSurfaceMaps';
import type { PickedBody } from '../types';

export interface MoonSystemRuntime {
  group: THREE.Group;
  pickProxies: THREE.Mesh[];
  getMoonPosition: (id: MoonKey, out: THREE.Vector3) => boolean;
  getMoonRadius: (id: MoonKey) => number | null;
  update: (dt: number, running: boolean, timeScale: number, planetWorldPos?: THREE.Vector3) => void;
  dispose: () => void;
}

interface OrbitingMoonEntry {
  id: MoonKey;
  orbitPivot: THREE.Group;
  holder: THREE.Object3D;
  bodyMesh: THREE.Mesh;
  radius: number;
  orbitSpeed: number;
  spinSpeed: number;
}

function createIrregularMoonGeo(seed: number): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(1, 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i += 1) {
    v.fromBufferAttribute(pos, i);
    const n =
      Math.sin(v.x * 3.1 + seed) * 0.14 +
      Math.cos(v.y * 3.7 - seed * 1.4) * 0.12 +
      Math.sin(v.z * 4.3 + seed * 0.7) * 0.11;
    const dCrater = Math.hypot(v.x - 0.65, v.y - 0.25, v.z + 0.55);
    const dent = dCrater < 0.55 ? (0.55 - dCrater) * 0.34 : 0;
    const scale = 1 + n - dent;
    pos.setXYZ(i, v.x * scale * 1.18, v.y * scale * 0.86, v.z * scale * 0.94);
  }
  geo.computeVertexNormals();
  return geo;
}

export function createMoonSystem(params: {
  spec: PlanetSpec;
  sharedSphereGeo: THREE.SphereGeometry;
  proxyGeo: THREE.SphereGeometry;
  proxyMat: THREE.MeshBasicMaterial;
  maxAnisotropy: number;
  isSoftwareGl: boolean;
}): MoonSystemRuntime | null {
  const { spec, sharedSphereGeo, proxyGeo, proxyMat, maxAnisotropy, isSoftwareGl } = params;
  const moonSpecs = getMoonsForPlanet(spec.id);
  if (moonSpecs.length === 0) return null;

  const group = new THREE.Group();
  const entries: OrbitingMoonEntry[] = [];
  const entryMap = new Map<MoonKey, OrbitingMoonEntry>();
  const pickProxies: THREE.Mesh[] = [];
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  let eclipseUniforms: MoonEclipseUniforms | undefined;
  let disposed = false;

  for (const m of moonSpecs) {
    const orbitPivot = new THREE.Group();
    orbitPivot.rotation.z = THREE.MathUtils.degToRad(m.inclinationDeg);
    orbitPivot.rotation.y = m.initialAngle;

    const holder = new THREE.Group();
    holder.position.set(spec.radius * m.orbitRatio, 0, 0);
    const moonR = spec.radius * m.radiusRatio;
    let bodyMesh: THREE.Mesh;

    if (m.id === 'moon') {
      const moonMat = new THREE.MeshStandardMaterial({
        color: 0xc8c3b9, roughness: m.roughness, metalness: m.metalness, envMapIntensity: 0.14,
      });
      eclipseUniforms = applyMoonEclipsePatch(moonMat, spec.radius);
      mats.push(moonMat);
      bodyMesh = new THREE.Mesh(sharedSphereGeo, moonMat);
      bodyMesh.scale.setScalar(moonR);
      void loadPlanetPhotoTexture('moon', maxAnisotropy, isSoftwareGl)
        .then(async (tex) => {
          if (disposed) { tex.dispose(); return; }
          textures.push(tex);
          moonMat.color.setHex(0xffffff);
          moonMat.map = tex;
          moonMat.needsUpdate = true;
          const derived = await derivePlanetSurfaceMapsAsync(tex, 'moon', maxAnisotropy, isSoftwareGl);
          if (!derived) return;
          if (disposed) { derived.normalMap.dispose(); return; }
          textures.push(derived.normalMap);
          moonMat.normalMap = derived.normalMap;
          moonMat.normalScale.set(1.25, 1.25);
          moonMat.needsUpdate = true;
        })
        .catch(() => {});
    } else if (m.irregularSeed !== undefined) {
      const geo = createIrregularMoonGeo(m.irregularSeed);
      const mat = new THREE.MeshStandardMaterial({
        color: m.irregularHex ?? 0x8d8279, roughness: m.roughness, metalness: m.metalness, envMapIntensity: 0.12,
      });
      geos.push(geo);
      mats.push(mat);
      bodyMesh = new THREE.Mesh(geo, mat);
      bodyMesh.scale.setScalar(moonR);
    } else {
      const tex = createProceduralMoonTexture(m.id as ProceduralMoonKind, isSoftwareGl);
      textures.push(tex);
      const mat = new THREE.MeshStandardMaterial({
        map: tex, bumpMap: tex, bumpScale: m.id === 'titan' ? 0.01 : 0.06,
        roughness: m.roughness, metalness: m.metalness,
        envMapIntensity: m.id === 'europa' || m.id === 'enceladus' ? 0.42 : 0.16,
      });
      mats.push(mat);
      bodyMesh = new THREE.Mesh(sharedSphereGeo, mat);
      bodyMesh.scale.setScalar(moonR);
    }

    holder.add(bodyMesh);
    if (m.hasAmberAtmo) {
      const atmoMat = createAtmosphereMaterial('#E8A44C', 0.88, '#FF7D2E', 0.55);
      const hazeMat = createFrontAtmosphereHazeMaterial('#F0B866', 0.46);
      mats.push(atmoMat, hazeMat);
      const atmoMesh = new THREE.Mesh(sharedSphereGeo, atmoMat);
      atmoMesh.scale.setScalar(moonR * 1.14);
      const hazeMesh = new THREE.Mesh(sharedSphereGeo, hazeMat);
      hazeMesh.scale.setScalar(moonR * 1.03);
      holder.add(atmoMesh, hazeMesh);
    }

    const proxy = new THREE.Mesh(proxyGeo, proxyMat);
    proxy.scale.setScalar(Math.max(1.2, moonR * 2.15));
    proxy.layers.set(1);
    proxy.userData = {
      picked: { kind: 'moon', id: m.id } satisfies PickedBody,
      label: `${m.name} · ${spec.name} Moon`,
    };
    holder.add(proxy);
    pickProxies.push(proxy);

    orbitPivot.add(holder);
    group.add(orbitPivot);
    const entry: OrbitingMoonEntry = {
      id: m.id, orbitPivot, holder, bodyMesh, radius: moonR, orbitSpeed: m.orbitSpeed, spinSpeed: m.spinSpeed,
    };
    entries.push(entry);
    entryMap.set(m.id, entry);
  }

  return {
    group,
    pickProxies,
    getMoonPosition(id, out) {
      const e = entryMap.get(id);
      if (!e) return false;
      e.holder.getWorldPosition(out);
      return true;
    },
    getMoonRadius(id) {
      return entryMap.get(id)?.radius ?? null;
    },
    update(dt, running, timeScale, planetWorldPos) {
      const scaled = dt * timeScale;
      for (const e of entries) {
        if (running) e.orbitPivot.rotation.y += scaled * e.orbitSpeed;
        e.bodyMesh.rotation.y += dt * e.spinSpeed;
      }
      if (eclipseUniforms && planetWorldPos) {
        eclipseUniforms.uEarthCenter.value.copy(planetWorldPos);
      }
    },
    dispose() {
      disposed = true;
      for (const t of textures) t.dispose();
      for (const g of geos) g.dispose();
      for (const m of mats) m.dispose();
    },
  };
}
