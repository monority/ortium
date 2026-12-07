import * as THREE from 'three';
import type { ObservatoryStar } from '../../../data/observatoryCatalog';
import { createPhotosphereMaterial } from '../../shaders/photosphereShader';
import {
  createDebrisDiskMaterial,
  createDustEnvelopeMaterial,
  createExoplanetSurfaceMaterial,
} from '../../shaders/stellarPhenomenaShader';

export interface StellarPhenomenonRuntime {
  group: THREE.Group;
  update: (dt: number, elapsed: number) => void;
  dispose: () => void;
}

function createSubtleOrbitLoop(
  radiusX: number,
  radiusZ: number,
  hex: number,
  opacity: number,
): THREE.LineLoop {
  const segs = 96;
  const pts: number[] = [];
  for (let i = 0; i < segs; i += 1) {
    const a = (i / segs) * Math.PI * 2;
    pts.push(Math.cos(a) * radiusX, 0, Math.sin(a) * radiusZ);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const mat = new THREE.LineBasicMaterial({
    color: hex,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  return new THREE.LineLoop(geo, mat);
}

export function buildStellarPhenomenon(
  star: ObservatoryStar,
  sharedSphereGeo: THREE.SphereGeometry,
  isSoftwareGl: boolean,
): StellarPhenomenonRuntime | null {
  if (!star.phenomenon) return null;

  const group = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const timedMats: THREE.ShaderMaterial[] = [];
  const R = star.visualRadius;

  let orbitPivot: THREE.Group | null = null;
  let orbitSpeed = 0;
  let diskMesh: THREE.Mesh | null = null;

  if (star.phenomenon === 'binary-wd') {
    // Sirius B: compact ultra-hot DA2 white dwarf companion on eccentric inclined orbit
    const plane = new THREE.Group();
    plane.rotation.set(THREE.MathUtils.degToRad(24), 0, THREE.MathUtils.degToRad(-14));

    const orbit = createSubtleOrbitLoop(R * 2.85, R * 2.35, 0x8fb8e8, 0.24);
    geos.push(orbit.geometry);
    mats.push(orbit.material as THREE.Material);
    plane.add(orbit);

    const wdMat = createPhotosphereMaterial('#F5FAFF', '#8CC4FF', {
      cellScale: 8.0,
      speed: 0.09,
      limbPower: 0.35,
      contrast: 0.35,
      luminanceGain: 1.45,
    });
    mats.push(wdMat);
    timedMats.push(wdMat);

    orbitPivot = new THREE.Group();
    const wdMesh = new THREE.Mesh(sharedSphereGeo, wdMat);
    wdMesh.scale.setScalar(Math.max(0.45, R * 0.19));
    wdMesh.position.set(R * 2.85, 0, 0);
    orbitPivot.add(wdMesh);
    plane.add(orbitPivot);
    group.add(plane);
    orbitSpeed = 0.42;
  }

  if (star.phenomenon === 'binary-gold-blue') {
    // Albireo B: iconic sapphire B8V companion orbiting gold giant Albireo A
    const plane = new THREE.Group();
    plane.rotation.set(THREE.MathUtils.degToRad(18), 0, THREE.MathUtils.degToRad(16));

    const orbit = createSubtleOrbitLoop(R * 3.1, R * 2.9, 0x89a8d4, 0.22);
    geos.push(orbit.geometry);
    mats.push(orbit.material as THREE.Material);
    plane.add(orbit);

    const blueMat = createPhotosphereMaterial('#E0EEFF', '#5698FF', {
      cellScale: 7.2,
      speed: 0.08,
      limbPower: 0.46,
      contrast: 0.48,
      luminanceGain: 1.24,
    });
    mats.push(blueMat);
    timedMats.push(blueMat);

    orbitPivot = new THREE.Group();
    const blueMesh = new THREE.Mesh(sharedSphereGeo, blueMat);
    blueMesh.scale.setScalar(R * 0.54);
    blueMesh.position.set(R * 3.1, 0, 0);
    orbitPivot.add(blueMesh);
    plane.add(orbitPivot);
    group.add(plane);
    orbitSpeed = 0.28;
  }

  if (star.phenomenon === 'debris-disk') {
    // Vega: inclined dusty infrared debris belt surrounding oblate rapid rotator
    const innerR = R * 1.55;
    const outerR = R * 3.65;
    const ringGeo = new THREE.RingGeometry(innerR, outerR, isSoftwareGl ? 56 : 112);
    const diskMat = createDebrisDiskMaterial(innerR, outerR, '#C2DEFF', '#4C76B8');
    geos.push(ringGeo);
    mats.push(diskMat);
    timedMats.push(diskMat);

    diskMesh = new THREE.Mesh(ringGeo, diskMat);
    diskMesh.rotation.set(Math.PI / 2 - 0.34, 0.18, 0);
    group.add(diskMesh);
  }

  if (star.phenomenon === 'dust-shell') {
    // Betelgeuse / Antares: expanding circumstellar mass-loss dust envelope
    const shellMat = createDustEnvelopeMaterial('#FF7D45', '#8C2518');
    mats.push(shellMat);
    timedMats.push(shellMat);

    const shellMesh = new THREE.Mesh(sharedSphereGeo, shellMat);
    shellMesh.scale.setScalar(R * 1.78);
    group.add(shellMesh);
  }

  if (star.phenomenon === 'exoplanet') {
    // Proxima b: rocky habitable-zone exoplanet orbiting flaring red dwarf Proxima Centauri
    const plane = new THREE.Group();
    plane.rotation.set(THREE.MathUtils.degToRad(14), 0, THREE.MathUtils.degToRad(-10));

    const hzOrbit = createSubtleOrbitLoop(R * 3.25, R * 3.25, 0x6ba892, 0.30);
    geos.push(hzOrbit.geometry);
    mats.push(hzOrbit.material as THREE.Material);
    plane.add(hzOrbit);

    const exoMat = createExoplanetSurfaceMaterial(star.position);
    mats.push(exoMat);

    orbitPivot = new THREE.Group();
    const exoMesh = new THREE.Mesh(sharedSphereGeo, exoMat);
    exoMesh.scale.setScalar(Math.max(0.32, R * 0.24));
    exoMesh.position.set(R * 3.25, 0, 0);
    orbitPivot.add(exoMesh);
    plane.add(orbitPivot);
    group.add(plane);
    orbitSpeed = 0.68;
  }

  return {
    group,
    update(dt, elapsed) {
      if (orbitPivot) orbitPivot.rotation.y += dt * orbitSpeed;
      if (diskMesh) diskMesh.rotation.z += dt * 0.06;
      for (const mat of timedMats) mat.uniforms.uTime.value = elapsed;
    },
    dispose() {
      for (const g of geos) g.dispose();
      for (const m of mats) m.dispose();
    },
  };
}
