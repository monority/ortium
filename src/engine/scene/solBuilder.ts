import * as THREE from 'three';
import { SOL_BODY } from '../../data/celestialCatalog';
import { createAtmosphereMaterial } from '../shaders/atmosphereShader';
import { createPhotosphereMaterial } from '../shaders/photosphereShader';
import {
  createRadialCoronaMaterial,
  createSolarProminenceMaterial,
} from '../shaders/solarCoronaShader';
import type { PickedBody } from '../types';
import { createSolarEnvironment } from './solarEnvironmentBuilder';

export interface SolRuntime {
  group: THREE.Group;
  proxy: THREE.Mesh;
  update: (elapsed: number) => void;
  dispose: () => void;
}

interface ProminenceSpec {
  lonDeg: number;
  latDeg: number;
  spanDeg: number;
  tiltDeg: number;
  archHeight: number;
  tubeRadius: number;
  phase: number;
}

const PROMINENCE_SPECS: ProminenceSpec[] = [
  { lonDeg: 18, latDeg: 16, spanDeg: 26, tiltDeg: 14, archHeight: 1.24, tubeRadius: 0.34, phase: 0.4 },
  { lonDeg: 82, latDeg: -14, spanDeg: 22, tiltDeg: -18, archHeight: 1.19, tubeRadius: 0.28, phase: 1.9 },
  { lonDeg: 146, latDeg: 21, spanDeg: 30, tiltDeg: 22, archHeight: 1.28, tubeRadius: 0.38, phase: 3.1 },
  { lonDeg: 212, latDeg: -18, spanDeg: 24, tiltDeg: -12, archHeight: 1.21, tubeRadius: 0.30, phase: 4.6 },
  { lonDeg: 278, latDeg: 12, spanDeg: 28, tiltDeg: 16, archHeight: 1.26, tubeRadius: 0.35, phase: 5.8 },
  { lonDeg: 332, latDeg: -22, spanDeg: 20, tiltDeg: -24, archHeight: 1.17, tubeRadius: 0.26, phase: 2.5 },
];

function sphericalPoint(radius: number, latRad: number, lonRad: number): THREE.Vector3 {
  const cosLat = Math.cos(latRad);
  return new THREE.Vector3(
    radius * cosLat * Math.cos(lonRad),
    radius * Math.sin(latRad),
    radius * cosLat * Math.sin(lonRad),
  );
}

function buildProminenceGeometry(spec: ProminenceSpec, isSoftwareGl: boolean): THREE.TubeGeometry {
  const R = SOL_BODY.radius;
  const lat0 = THREE.MathUtils.degToRad(spec.latDeg);
  const lon0 = THREE.MathUtils.degToRad(spec.lonDeg);
  const halfSpan = THREE.MathUtils.degToRad(spec.spanDeg * 0.5);
  const tilt = THREE.MathUtils.degToRad(spec.tiltDeg);

  const pStart = sphericalPoint(R * 0.97, lat0 - Math.sin(tilt) * halfSpan, lon0 - halfSpan);
  const pEnd = sphericalPoint(R * 0.97, lat0 + Math.sin(tilt) * halfSpan, lon0 + halfSpan);
  const pMid1 = sphericalPoint(
    R * (1 + (spec.archHeight - 1) * 0.82),
    lat0 - Math.sin(tilt) * halfSpan * 0.35,
    lon0 - halfSpan * 0.42,
  );
  const pApex = sphericalPoint(R * spec.archHeight, lat0 + Math.sin(tilt) * 0.08, lon0);
  const pMid2 = sphericalPoint(
    R * (1 + (spec.archHeight - 1) * 0.82),
    lat0 + Math.sin(tilt) * halfSpan * 0.35,
    lon0 + halfSpan * 0.42,
  );

  const curve = new THREE.CatmullRomCurve3([pStart, pMid1, pApex, pMid2, pEnd]);
  return new THREE.TubeGeometry(
    curve,
    isSoftwareGl ? 18 : 32,
    spec.tubeRadius,
    isSoftwareGl ? 6 : 10,
    false,
  );
}

export function createSolRuntime(
  sharedSphereGeo: THREE.SphereGeometry,
  proxyGeo: THREE.SphereGeometry,
  proxyMat: THREE.MeshBasicMaterial,
  isSoftwareGl = false,
): SolRuntime {
  const group = new THREE.Group();
  const spinGroup = new THREE.Group();
  group.add(spinGroup);

  const solMat = createPhotosphereMaterial('#FFF8E4', '#E4721E', {
    cellScale: 6.4,
    speed: 0.055,
    limbPower: 0.58,
    contrast: 0.78,
    spotStrength: 0.74,
    faculaeStrength: 0.92,
    luminanceGain: 1.28,
  });
  const solMesh = new THREE.Mesh(sharedSphereGeo, solMat);
  solMesh.scale.setScalar(SOL_BODY.radius);
  spinGroup.add(solMesh);

  // Tight fiery chromosphere limb shell
  const innerCoronaMat = createAtmosphereMaterial('#FFAC4A', 1.05, '#FF5C1E', 0.2);
  const innerCorona = new THREE.Mesh(sharedSphereGeo, innerCoronaMat);
  innerCorona.scale.setScalar(SOL_BODY.radius * 1.11);
  group.add(innerCorona);

  // 3D magnetic plasma prominence loops arching off active solar latitudes
  const prominenceGeos: THREE.TubeGeometry[] = [];
  const prominenceMats: THREE.ShaderMaterial[] = [];
  for (const spec of PROMINENCE_SPECS) {
    const geo = buildProminenceGeometry(spec, isSoftwareGl);
    const mat = createSolarProminenceMaterial(spec.phase);
    prominenceGeos.push(geo);
    prominenceMats.push(mat);
    spinGroup.add(new THREE.Mesh(geo, mat));
  }

  // View-aligned radial streaming solar corona (SOHO coronagraph style)
  const coronaPlaneGeo = new THREE.PlaneGeometry(2, 2);
  const radialCoronaMat = createRadialCoronaMaterial(SOL_BODY.radius * 2.55);
  const radialCorona = new THREE.Mesh(coronaPlaneGeo, radialCoronaMat);
  radialCorona.renderOrder = 2;
  group.add(radialCorona);

  const proxy = new THREE.Mesh(proxyGeo, proxyMat);
  proxy.scale.setScalar(SOL_BODY.radius * 1.25);
  proxy.layers.set(1);
  proxy.userData = {
    picked: { kind: 'sol', id: 'sol' } satisfies PickedBody,
    label: 'Sol · G2V Star',
  };
  group.add(proxy);

  const sunLight = new THREE.PointLight(0xfff2dc, 4.1, 0, 0);
  group.add(sunLight);

  const hemiFill = new THREE.HemisphereLight(0x6e85b7, 0x0b0d14, 0.22);
  group.add(hemiFill);

  const solarEnv = createSolarEnvironment();
  group.add(solarEnv.group);

  return {
    group,
    proxy,
    update(elapsed) {
      solMat.uniforms.uTime.value = elapsed;
      radialCoronaMat.uniforms.uTime.value = elapsed;
      for (const mat of prominenceMats) {
        mat.uniforms.uTime.value = elapsed;
      }
      solarEnv.update(elapsed);
      spinGroup.rotation.y = elapsed * 0.025;
      const pulse = 1 + Math.sin(elapsed * 0.9) * 0.025;
      radialCoronaMat.uniforms.uScale.value = SOL_BODY.radius * 2.55 * pulse;
    },
    dispose() {
      solMat.dispose();
      innerCoronaMat.dispose();
      radialCoronaMat.dispose();
      coronaPlaneGeo.dispose();
      solarEnv.dispose();
      for (const geo of prominenceGeos) geo.dispose();
      for (const mat of prominenceMats) mat.dispose();
    },
  };
}
