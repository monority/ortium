import * as THREE from 'three';
import { createMicroParticleEmissionMaterial } from '../../shaders/deepSkyParticleShader';
import {
  buildEmissionPoints,
  makeSeededRng,
  sampleGauss,
  type ParticleSculptureRuntime,
} from './particleCloudUtils';

export function buildCrabM1Points(
  radius: number,
  pixelRatio: number,
  isSoftwareGl: boolean,
): ParticleSculptureRuntime {
  const group = new THREE.Group();
  group.rotation.set(0.28, -0.35, 0.36);

  const rand = makeSeededRng(1054001);
  const count = isSoftwareGl ? 4200 : 12000;
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const alphas = new Float32Array(count);
  const kinds = new Float32Array(count);

  const filEnd = Math.floor(count * 0.66);
  const synchEnd = Math.floor(count * 0.90);
  const filamentCount = 32;

  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3;
    if (i < filEnd) {
      const fIdx = i % filamentCount;
      const t = rand() * Math.PI * 2;
      const seedA = fIdx * 1.6180339;
      const seedB = fIdx * 2.3999632;
      const lat = Math.sin(t + seedA) * 1.18 + Math.cos(t * 2.0 + seedB) * 0.24;
      const lon = seedB + t * (0.65 + (fIdx % 3) * 0.25) + Math.sin(t * 3.0 + seedA) * 0.38;
      const shellR = (0.58 + 0.16 * Math.sin(t * 2.0 + seedA) + sampleGauss(rand) * 0.055) * radius;
      const cosLat = Math.cos(lat);
      pos[i3] = cosLat * Math.cos(lon) * shellR * 1.05 + sampleGauss(rand) * radius * 0.025;
      pos[i3 + 1] = Math.sin(lat) * shellR * 0.76 + sampleGauss(rand) * radius * 0.025;
      pos[i3 + 2] = cosLat * Math.sin(lon) * shellR * 0.80 + sampleGauss(rand) * radius * 0.025;

      const paletteRoll = (fIdx % 5) / 4;
      if (paletteRoll < 0.45) {
        col[i3] = 0.88; col[i3 + 1] = 0.32; col[i3 + 2] = 0.20;
      } else if (paletteRoll < 0.75) {
        col[i3] = 0.82; col[i3 + 1] = 0.56; col[i3 + 2] = 0.26;
      } else {
        col[i3] = 0.28; col[i3 + 1] = 0.78; col[i3 + 2] = 0.68;
      }
      const isKnot = rand() < 0.28;
      kinds[i] = isKnot ? 0.0 : 1.0;
      sizes[i] = isKnot ? 0.55 + rand() * 0.85 : 1.15 + rand() * 1.25;
      alphas[i] = isKnot ? 0.34 + rand() * 0.42 : 0.055 + rand() * 0.055;
    } else if (i < synchEnd) {
      const r = Math.pow(rand(), 1.55) * radius * 0.52;
      const u = rand() * 2 - 1;
      const th = rand() * Math.PI * 2;
      const s = Math.sqrt(Math.max(0, 1 - u * u));
      pos[i3] = r * s * Math.cos(th) * 1.05;
      pos[i3 + 1] = r * u * 0.78;
      pos[i3 + 2] = r * s * Math.sin(th) * 0.82;
      const core = Math.max(0, 1.0 - r / (radius * 0.52));
      col[i3] = 0.44 + core * 0.38; col[i3 + 1] = 0.78 + core * 0.16; col[i3 + 2] = 1.0;
      kinds[i] = rand() < 0.18 ? 0.0 : 1.0;
      sizes[i] = kinds[i] < 0.5 ? 0.46 + rand() * 0.75 : 1.35 + rand() * 1.35;
      alphas[i] = kinds[i] < 0.5 ? 0.26 + core * 0.44 : 0.048 + core * 0.068;
    } else {
      const th = rand() * Math.PI * 2;
      const rRing = (0.22 + sampleGauss(rand) * 0.045) * radius;
      pos[i3] = Math.cos(th) * rRing;
      pos[i3 + 1] = sampleGauss(rand) * radius * 0.025;
      pos[i3 + 2] = Math.sin(th) * rRing;
      col[i3] = 0.68; col[i3 + 1] = 0.90; col[i3 + 2] = 1.0;
      kinds[i] = rand() < 0.35 ? 0.0 : 1.0;
      sizes[i] = kinds[i] < 0.5 ? 0.52 + rand() * 0.65 : 1.05 + rand() * 0.95;
      alphas[i] = kinds[i] < 0.5 ? 0.44 + rand() * 0.36 : 0.075 + rand() * 0.065;
    }
  }

  const mat = createMicroParticleEmissionMaterial(pixelRatio, 0.42);
  const points = buildEmissionPoints(pos, col, sizes, alphas, kinds, mat);
  group.add(points);

  return {
    group,
    update(dt, _elapsed, nextRatio) {
      group.rotation.y += dt * 0.014;
      mat.uniforms.uPixelRatio.value = nextRatio;
    },
    setFilter(idx) {
      mat.uniforms.uFilter.value = idx;
    },
    dispose() {
      points.geometry.dispose();
      mat.dispose();
    },
  };
}

export function buildRingM57Points(
  radius: number,
  pixelRatio: number,
  isSoftwareGl: boolean,
): ParticleSculptureRuntime {
  const group = new THREE.Group();
  group.rotation.set(0.62, -0.26, 0.18);

  const rand = makeSeededRng(5705701);
  const count = isSoftwareGl ? 3600 : 10000;
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const alphas = new Float32Array(count);
  const kinds = new Float32Array(count);

  const torusEnd = Math.floor(count * 0.78);
  const mistEnd = Math.floor(count * 0.91);

  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3;
    if (i < torusEnd) {
      const phi = rand() * Math.PI * 2;
      const psi = rand() * Math.PI * 2;
      const majorR = 0.54 * radius;
      const minorR = (0.14 + Math.pow(rand(), 0.7) * 0.12) * radius;
      const clump = 1.0 + 0.08 * Math.sin(phi * 7.0) + 0.05 * Math.cos(phi * 13.0 + psi * 2.0);
      const rad = (majorR + Math.cos(psi) * minorR) * clump;
      pos[i3] = Math.cos(phi) * rad * 1.06;
      pos[i3 + 1] = Math.sin(psi) * minorR * 1.48;
      pos[i3 + 2] = Math.sin(phi) * rad * 0.92;

      const ionT = THREE.MathUtils.clamp((rad / radius - 0.38) / 0.36, 0, 1);
      if (ionT < 0.45) {
        const k = ionT / 0.45;
        col[i3] = THREE.MathUtils.lerp(0.28, 0.88, k);
        col[i3 + 1] = THREE.MathUtils.lerp(0.84, 0.72, k);
        col[i3 + 2] = THREE.MathUtils.lerp(0.76, 0.34, k);
      } else {
        const k = (ionT - 0.45) / 0.55;
        col[i3] = THREE.MathUtils.lerp(0.88, 0.86, k);
        col[i3 + 1] = THREE.MathUtils.lerp(0.72, 0.24, k);
        col[i3 + 2] = THREE.MathUtils.lerp(0.34, 0.28, k);
      }
      const isKnot = rand() < 0.24;
      kinds[i] = isKnot ? 0.0 : 1.0;
      sizes[i] = isKnot ? 0.48 + rand() * 0.78 : 1.15 + rand() * 1.20;
      alphas[i] = isKnot ? 0.30 + rand() * 0.42 : 0.052 + rand() * 0.052;
    } else if (i < mistEnd) {
      const r = Math.pow(rand(), 0.75) * radius * 0.44;
      const th = rand() * Math.PI * 2;
      pos[i3] = Math.cos(th) * r * 1.04;
      pos[i3 + 1] = sampleGauss(rand) * radius * 0.14;
      pos[i3 + 2] = Math.sin(th) * r * 0.92;
      col[i3] = 0.38; col[i3 + 1] = 0.74; col[i3 + 2] = 0.96;
      kinds[i] = rand() < 0.14 ? 0.0 : 1.0;
      sizes[i] = kinds[i] < 0.5 ? 0.42 + rand() * 0.65 : 1.35 + rand() * 1.25;
      alphas[i] = kinds[i] < 0.5 ? 0.20 + rand() * 0.30 : 0.038 + rand() * 0.036;
    } else {
      const sign = i % 2 === 0 ? 1 : -1;
      const h = (0.24 + Math.pow(rand(), 0.85) * 0.56) * radius;
      const spreadR = (0.22 + (h / radius) * 0.34) * Math.sqrt(rand()) * radius;
      const th = rand() * Math.PI * 2;
      pos[i3] = Math.cos(th) * spreadR;
      pos[i3 + 1] = sign * h;
      pos[i3 + 2] = Math.sin(th) * spreadR;
      col[i3] = 0.74; col[i3 + 1] = 0.24; col[i3 + 2] = 0.30;
      kinds[i] = 1.0;
      sizes[i] = 1.45 + rand() * 1.45;
      alphas[i] = 0.026 + rand() * 0.026;
    }
  }

  const mat = createMicroParticleEmissionMaterial(pixelRatio, 0.40);
  const points = buildEmissionPoints(pos, col, sizes, alphas, kinds, mat);
  group.add(points);

  return {
    group,
    update(dt, _elapsed, nextRatio) {
      group.rotation.y += dt * 0.016;
      mat.uniforms.uPixelRatio.value = nextRatio;
    },
    setFilter(idx) {
      mat.uniforms.uFilter.value = idx;
    },
    dispose() {
      points.geometry.dispose();
      mat.dispose();
    },
  };
}
