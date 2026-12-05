import * as THREE from 'three';
import type { MoonKey, PlanetSpec } from '../../data/celestialCatalog';
import { computeKeplerPoint, meanToTrueAnomaly } from '../../data/keplerOrbit';
import { createAtmosphereMaterial, createFrontAtmosphereHazeMaterial, createPlanetaryRingMaterial } from '../shaders/atmosphereShader';
import { createEarthCloudMaterial } from '../shaders/earthCloudShader';
import { createEarthNightMaterial } from '../shaders/earthNightShader';
import { createDirectionalOrbitLoop } from '../shaders/orbitTrailShader';
import { applyPlanetPbrPatch } from '../shaders/planetPbrPatch';
import { createPolarAuroraMaterial } from '../shaders/polarAuroraShader';
import { createProceduralMoonTexture } from '../textures/moonSurfaceTextures';
import { hasPlanetPhotoTexture, loadPlanetPhotoTexture } from '../textures/planetAssetLoader';
import { derivePlanetSurfaceMapsAsync } from '../textures/planetSurfaceMaps';
import type { PickedBody } from '../types';
import { createMoonSystem } from './moonSystemBuilder';

const _worldPos = new THREE.Vector3();

export interface PlanetRuntime {
  spec: PlanetSpec;
  orbitPlane: THREE.Group;
  orbitLine: THREE.LineLoop;
  proxy: THREE.Mesh;
  moonProxies: THREE.Mesh[];
  setAngle: (rad: number) => void;
  getWorldPosition: (out: THREE.Vector3) => void;
  getMoonPosition: (id: MoonKey, out: THREE.Vector3) => boolean;
  getMoonRadius: (id: MoonKey) => number | null;
  update: (dt: number, elapsed: number, running: boolean, timeScale: number) => void;
  dispose: () => void;
}

const getNormalScale = (id: PlanetSpec['id']) =>
  id === 'mercury' || id === 'mars' ? 1.18 : id === 'earth' ? 0.92 : id === 'venus' ? 0.36 : 0.28;
const getPolarScaleY = (id: PlanetSpec['id']) =>
  id === 'saturn' ? 0.90 : id === 'jupiter' ? 0.935 : 1.0;

export function createPlanetRuntime(params: {
  spec: PlanetSpec;
  sharedSphereGeo: THREE.SphereGeometry;
  proxyGeo: THREE.SphereGeometry;
  proxyMat: THREE.MeshBasicMaterial;
  maxAnisotropy: number;
  isSoftwareGl: boolean;
}): PlanetRuntime {
  const { spec, sharedSphereGeo, proxyGeo, proxyMat, maxAnisotropy, isSoftwareGl } = params;
  const isEarth = spec.id === 'earth';
  const periRad = THREE.MathUtils.degToRad(spec.perihelionDeg);

  const orbitPlane = new THREE.Group();
  if (spec.orbitInclinationDeg) {
    orbitPlane.rotation.z = THREE.MathUtils.degToRad(spec.orbitInclinationDeg);
    orbitPlane.rotation.y = 0.65;
  }

  const { loop: orbitLine, material: orbitMat } = createDirectionalOrbitLoop(
    spec.orbitRadius, spec.atmosphereHex ?? spec.baseHex, spec.eccentricity, periRad,
  );
  const pivot = new THREE.Group();
  const tiltGroup = new THREE.Group();
  const tiltRad = THREE.MathUtils.degToRad(spec.axialTiltDeg);
  tiltGroup.rotation.z = tiltRad;
  pivot.add(tiltGroup);
  orbitPlane.add(orbitLine, pivot);

  const disposableGeos: THREE.BufferGeometry[] = [orbitLine.geometry];
  const disposableMats: THREE.Material[] = [orbitMat];
  const disposableTex: THREE.Texture[] = [];

  const surfaceMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(spec.baseHex),
    metalness: isEarth ? 0.08 : 0.04,
    roughness: isEarth ? 0.52 : 0.86,
    envMapIntensity: isEarth ? 0.42 : 0.22,
  });
  const pbrUniforms = applyPlanetPbrPatch(surfaceMat, spec);
  pbrUniforms.uOrtiumRingNormal.value.set(-Math.sin(tiltRad), Math.cos(tiltRad), 0).normalize();
  disposableMats.push(surfaceMat);

  const polarY = getPolarScaleY(spec.id);
  const bodyMesh = new THREE.Mesh(sharedSphereGeo, surfaceMat);
  bodyMesh.scale.set(spec.radius, spec.radius * polarY, spec.radius);
  tiltGroup.add(bodyMesh);

  let nightMesh: THREE.Mesh | undefined;
  let nightMat: THREE.ShaderMaterial | undefined;
  let cloudMesh: THREE.Mesh | undefined;
  let cloudMat: THREE.ShaderMaterial | undefined;
  let auroraMat: THREE.ShaderMaterial | undefined;
  let disposed = false;

  if (isEarth) {
    nightMat = createEarthNightMaterial();
    disposableMats.push(nightMat);
    nightMesh = new THREE.Mesh(sharedSphereGeo, nightMat);
    nightMesh.scale.setScalar(spec.radius * 1.004);
    tiltGroup.add(nightMesh);
  }
  if (spec.auroraColors) {
    auroraMat = createPolarAuroraMaterial(spec.auroraColors[0], spec.auroraColors[1], isEarth ? 0.72 : 0.54);
    disposableMats.push(auroraMat);
    const auroraMesh = new THREE.Mesh(sharedSphereGeo, auroraMat);
    auroraMesh.scale.set(spec.radius * 1.028, spec.radius * 1.028 * polarY, spec.radius * 1.028);
    tiltGroup.add(auroraMesh);
  }

  if (hasPlanetPhotoTexture(spec.id)) {
    void loadPlanetPhotoTexture(spec.id, maxAnisotropy, isSoftwareGl).then(async (tex) => {
      if (disposed) { tex.dispose(); return; }
      disposableTex.push(tex);
      surfaceMat.color.setHex(0xffffff);
      surfaceMat.map = tex;
      surfaceMat.needsUpdate = true;
      const derived = await derivePlanetSurfaceMapsAsync(tex, spec.id, maxAnisotropy, isSoftwareGl);
      if (!derived) return;
      if (disposed) { derived.normalMap.dispose(); derived.roughnessMap?.dispose(); derived.landMask?.dispose(); return; }
      disposableTex.push(derived.normalMap);
      surfaceMat.normalMap = derived.normalMap;
      surfaceMat.normalScale.setScalar(getNormalScale(spec.id));
      if (derived.roughnessMap) { disposableTex.push(derived.roughnessMap); surfaceMat.roughnessMap = derived.roughnessMap; surfaceMat.roughness = 1.0; }
      if (derived.landMask && nightMat) { disposableTex.push(derived.landMask); nightMat.uniforms.uLandMask.value = derived.landMask; nightMat.uniforms.uHasLandMask.value = 1; }
      surfaceMat.needsUpdate = true;
    }).catch(() => {});
  } else if (spec.id === 'pluto') {
    const tex = createProceduralMoonTexture('pluto', isSoftwareGl);
    disposableTex.push(tex);
    surfaceMat.color.setHex(0xffffff);
    surfaceMat.map = tex; surfaceMat.bumpMap = tex; surfaceMat.bumpScale = 0.08;
    surfaceMat.needsUpdate = true;
  }

  const moonSystem = createMoonSystem({ spec, sharedSphereGeo, proxyGeo, proxyMat, maxAnisotropy, isSoftwareGl });
  if (moonSystem) pivot.add(moonSystem.group);

  if (spec.hasClouds) {
    cloudMat = createEarthCloudMaterial();
    disposableMats.push(cloudMat);
    cloudMesh = new THREE.Mesh(sharedSphereGeo, cloudMat);
    cloudMesh.scale.setScalar(spec.radius * 1.019);
    tiltGroup.add(cloudMesh);
  }
  if (spec.atmosphereHex) {
    const baseI = spec.atmosphereIntensity ?? 0.65;
    const sunsetHex = isEarth ? '#FF7D3B' : spec.id === 'mars' ? '#FF9A66' : spec.atmosphereHex;
    const atmoMat = createAtmosphereMaterial(spec.atmosphereHex, baseI, sunsetHex, isEarth ? 0.62 : 0.36);
    const hazeMat = createFrontAtmosphereHazeMaterial(spec.atmosphereHex, baseI * (isEarth ? 0.55 : 0.38));
    disposableMats.push(atmoMat, hazeMat);
    const hazeMesh = new THREE.Mesh(sharedSphereGeo, hazeMat);
    hazeMesh.scale.set(spec.radius * 1.011, spec.radius * 1.011 * polarY, spec.radius * 1.011);
    const atmoMesh = new THREE.Mesh(sharedSphereGeo, atmoMat);
    atmoMesh.scale.set(spec.radius * 1.072, spec.radius * 1.072 * polarY, spec.radius * 1.072);
    tiltGroup.add(hazeMesh, atmoMesh);
  }

  let ringMat: THREE.ShaderMaterial | undefined;
  if (spec.hasRings && spec.ringInnerRatio && spec.ringOuterRatio) {
    const innerR = spec.radius * spec.ringInnerRatio;
    const outerR = spec.radius * spec.ringOuterRatio;
    const ringGeo = new THREE.RingGeometry(innerR, outerR, 144);
    ringMat = createPlanetaryRingMaterial({
      innerRadius: innerR, outerRadius: outerR, planetRadius: spec.radius,
      tintA: spec.id === 'saturn' ? '#E5CFA8' : '#90DAE6',
      tintB: spec.id === 'saturn' ? '#927B5A' : '#4C7E8C',
      cassiniStrength: spec.id === 'saturn' ? 0.96 : 0.35,
    });
    disposableGeos.push(ringGeo); disposableMats.push(ringMat);
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 2;
    tiltGroup.add(ringMesh);
  }

  const proxy = new THREE.Mesh(proxyGeo, proxyMat);
  proxy.scale.setScalar(Math.max(4.4, spec.radius * 1.4));
  proxy.layers.set(1);
  proxy.userData = { picked: { kind: 'planet', id: spec.id } satisfies PickedBody, label: `${spec.name} · ${spec.classification}` };
  pivot.add(proxy);

  let angle = spec.initialAngle;
  let lastSyncedAngle = Number.NaN;
  let speedFactor = 1;

  const syncOrbitPosition = (force = false) => {
    if (!force && angle === lastSyncedAngle) return;
    lastSyncedAngle = angle;
    const pt = computeKeplerPoint(spec.orbitRadius, spec.eccentricity, periRad, angle);
    speedFactor = pt.speedFactor;
    pivot.position.set(pt.x, 0, pt.z);
    orbitMat.uniforms.uPlanetAngle.value = angle;
    pivot.updateWorldMatrix(true, false);
    pivot.getWorldPosition(_worldPos);
    pbrUniforms.uOrtiumPlanetCenter.value.copy(_worldPos);
    if (ringMat) ringMat.uniforms.uPlanetCenter.value.copy(_worldPos);
  };
  syncOrbitPosition(true);

  return {
    spec, orbitPlane, orbitLine, proxy,
    moonProxies: moonSystem?.pickProxies ?? [],
    setAngle(rad) { angle = meanToTrueAnomaly(rad - periRad, spec.eccentricity); syncOrbitPosition(true); },
    getWorldPosition(out) { pivot.getWorldPosition(out); },
    getMoonPosition: (id, out) => moonSystem?.getMoonPosition(id, out) ?? false,
    getMoonRadius: (id) => moonSystem?.getMoonRadius(id) ?? null,
    update(dt, elapsed, running, timeScale) {
      if (running) { angle += spec.orbitSpeed * dt * timeScale * 0.24 * speedFactor; syncOrbitPosition(); }
      moonSystem?.update(dt, running, timeScale, _worldPos);
      const spin = spec.rotationSpeed * dt * 0.35;
      bodyMesh.rotation.y += spin;
      if (nightMesh) nightMesh.rotation.y += spin;
      if (cloudMesh) cloudMesh.rotation.y += spec.rotationSpeed * dt * 0.42;
      if (cloudMat) cloudMat.uniforms.uTime.value = elapsed;
      if (auroraMat) auroraMat.uniforms.uTime.value = elapsed;
      pbrUniforms.uOrtiumTime.value = elapsed;
    },
    dispose() {
      disposed = true; moonSystem?.dispose();
      disposableTex.forEach((t) => t.dispose());
      disposableGeos.forEach((g) => g.dispose());
      disposableMats.forEach((m) => m.dispose());
    },
  };
}
