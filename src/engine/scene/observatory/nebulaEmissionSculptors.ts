import * as THREE from 'three';
import {
  createMicroParticleDustMaterial,
  createMicroParticleEmissionMaterial,
} from '../../shaders/deepSkyParticleShader';
import {
  buildDustPoints,
  buildEmissionPoints,
  makeSeededRng,
  sampleGauss,
  type ParticleSculptureRuntime,
} from './particleCloudUtils';

export type { ParticleSculptureRuntime };

export function buildOrionM42Points(
  radius: number,
  pixelRatio: number,
  isSoftwareGl: boolean,
): ParticleSculptureRuntime {
  const group = new THREE.Group();
  const rand = makeSeededRng(4204201);
  const count = isSoftwareGl ? 4800 : 14000;
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const alphas = new Float32Array(count);
  const kinds = new Float32Array(count);

  const cavityEnd = Math.floor(count * 0.28);
  const wingsEnd = Math.floor(count * 0.88);

  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3;
    if (i < cavityEnd) {
      const th = rand() * Math.PI * 2;
      const u = rand() * 2 - 1;
      const s = Math.sqrt(Math.max(0, 1 - u * u));
      const shellR = (0.14 + Math.pow(rand(), 1.45) * 0.34) * radius;
      const ripple = 1.0 + 0.16 * Math.sin(th * 3.0 + u * 4.0);
      pos[i3] = s * Math.cos(th) * shellR * ripple - radius * 0.04;
      pos[i3 + 1] = u * shellR * 0.92;
      pos[i3 + 2] = s * Math.sin(th) * shellR * 0.86;

      const coreHot = Math.max(0, 1.0 - shellR / (radius * 0.45));
      col[i3] = 0.56 + coreHot * 0.40;
      col[i3 + 1] = 0.84 + coreHot * 0.14;
      col[i3 + 2] = 0.98;
      const isStar = rand() < 0.12;
      kinds[i] = isStar ? 0.0 : 1.0;
      sizes[i] = isStar ? 0.52 + rand() * 0.95 : 1.35 + rand() * 1.45;
      alphas[i] = isStar ? 0.38 + rand() * 0.48 : 0.055 + coreHot * 0.075;
    } else if (i < wingsEnd) {
      const strand = i % 18;
      const baseAz = (strand / 18) * Math.PI * 2 + Math.sin(strand * 1.7) * 0.4;
      const baseEl = ((strand % 5) - 2) * 0.28;
      const t = Math.pow(rand(), 0.78);
      const r = (0.24 + t * 0.76) * radius;
      const curl = t * 1.15;
      const az = baseAz + Math.sin(curl * 2.1 + strand) * 0.42 + sampleGauss(rand) * 0.26;
      const el = baseEl + Math.cos(curl * 1.8 - strand) * 0.32 + sampleGauss(rand) * 0.24;
      const cosEl = Math.cos(el);
      pos[i3] = cosEl * Math.cos(az) * r * 1.08;
      pos[i3 + 1] = Math.sin(el) * r * 0.95;
      pos[i3 + 2] = cosEl * Math.sin(az) * r * 0.92;

      const outer = THREE.MathUtils.clamp((r / radius - 0.32) * 1.45, 0, 1);
      col[i3] = THREE.MathUtils.lerp(0.84, 0.46, outer);
      col[i3 + 1] = THREE.MathUtils.lerp(0.28, 0.24, outer);
      col[i3 + 2] = THREE.MathUtils.lerp(0.42, 0.56, outer);
      const isStar = rand() < 0.07;
      kinds[i] = isStar ? 0.0 : 1.0;
      sizes[i] = isStar ? 0.42 + rand() * 0.85 : 1.55 + rand() * 1.75;
      alphas[i] = isStar ? 0.24 + rand() * 0.45 : (0.042 + rand() * 0.048) * (1.0 - outer * 0.52);
    } else {
      const r = Math.pow(rand(), 1.35) * radius * 0.86;
      const u = rand() * 2 - 1;
      const th = rand() * Math.PI * 2;
      const s = Math.sqrt(Math.max(0, 1 - u * u));
      pos[i3] = r * s * Math.cos(th);
      pos[i3 + 1] = r * u;
      pos[i3 + 2] = r * s * Math.sin(th);
      col[i3] = 0.92 + rand() * 0.08; col[i3 + 1] = 0.86 + rand() * 0.12; col[i3 + 2] = 0.82 + rand() * 0.18;
      kinds[i] = 0.0;
      sizes[i] = 0.38 + Math.pow(rand(), 3.0) * 1.15;
      alphas[i] = 0.22 + rand() * 0.56;
    }
  }

  const emitMat = createMicroParticleEmissionMaterial(pixelRatio, 0.46);
  const emitPoints = buildEmissionPoints(pos, col, sizes, alphas, kinds, emitMat);

  // Sculpted 3D "Fish's Mouth" dark molecular dust pillar intruding in foreground of Trapezium
  const dustCount = isSoftwareGl ? 800 : 2200;
  const dPos = new Float32Array(dustCount * 3);
  const dSize = new Float32Array(dustCount);
  const dAlpha = new Float32Array(dustCount);
  for (let i = 0; i < dustCount; i += 1) {
    const i3 = i * 3;
    const t = rand();
    dPos[i3] = (0.12 + t * 0.42 + sampleGauss(rand) * 0.09) * radius;
    dPos[i3 + 1] = (0.06 + t * 0.24 + Math.sin(t * 3.2) * 0.06 + sampleGauss(rand) * 0.07) * radius;
    dPos[i3 + 2] = (0.18 + t * 0.26 + sampleGauss(rand) * 0.09) * radius;
    dSize[i] = 1.45 + rand() * 1.55;
    dAlpha[i] = 0.28 + rand() * 0.24;
  }
  const dustMat = createMicroParticleDustMaterial(pixelRatio);
  const dustPoints = buildDustPoints(dPos, dSize, dAlpha, dustMat);
  group.add(dustPoints, emitPoints);

  return {
    group,
    update(dt, _elapsed, nextRatio) {
      group.rotation.y += dt * 0.008;
      emitMat.uniforms.uPixelRatio.value = nextRatio;
      dustMat.uniforms.uPixelRatio.value = nextRatio;
    },
    setFilter(idx) {
      emitMat.uniforms.uFilter.value = idx;
      dustMat.uniforms.uFilter.value = idx;
    },
    dispose() {
      emitPoints.geometry.dispose();
      emitMat.dispose();
      dustPoints.geometry.dispose();
      dustMat.dispose();
    },
  };
}

const SISTER_ANCHORS: ReadonlyArray<readonly [number, number, number]> = [
  [-0.12, -0.02, 0.16], [0.20, 0.24, 0.10], [0.12, -0.24, 0.12],
  [-0.34, -0.04, 0.06], [0.40, -0.10, -0.06], [-0.22, 0.28, -0.08],
];

export function buildPleiadesM45Points(
  radius: number,
  pixelRatio: number,
  isSoftwareGl: boolean,
): ParticleSculptureRuntime {
  const group = new THREE.Group();
  const rand = makeSeededRng(4504501);
  const count = isSoftwareGl ? 2600 : 7500;
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const alphas = new Float32Array(count);
  const kinds = new Float32Array(count);

  const cosR = Math.cos(0.42);
  const sinR = Math.sin(0.42);

  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3;
    const anchor = SISTER_ANCHORS[i % SISTER_ANCHORS.length];
    const stream = (i % 14) - 6.5;
    const along = (rand() - 0.5) * 1.15;
    const lx = anchor[0] + along * 0.58;
    const ly = anchor[1] + stream * 0.026 + Math.sin(along * 4.5 + stream) * 0.04 + sampleGauss(rand) * 0.032;
    const lz = anchor[2] + sampleGauss(rand) * 0.16;

    pos[i3] = (lx * cosR - ly * sinR) * radius;
    pos[i3 + 1] = (lx * sinR + ly * cosR) * radius;
    pos[i3 + 2] = lz * radius;

    const starProx = Math.exp(-along * along * 4.2);
    const isStar = rand() < 0.09;
    col[i3] = THREE.MathUtils.lerp(0.32, 0.78, starProx);
    col[i3 + 1] = THREE.MathUtils.lerp(0.56, 0.89, starProx);
    col[i3 + 2] = 1.0;
    kinds[i] = isStar ? 0.0 : 1.0;
    sizes[i] = isStar ? 0.42 + Math.pow(rand(), 2.8) * 0.95 : 1.35 + rand() * 1.45;
    alphas[i] = isStar ? 0.26 + rand() * 0.46 : (0.026 + starProx * 0.056);
  }

  const emitMat = createMicroParticleEmissionMaterial(pixelRatio, 0.48);
  const points = buildEmissionPoints(pos, col, sizes, alphas, kinds, emitMat);
  group.add(points);

  return {
    group,
    update(dt, _elapsed, nextRatio) {
      group.rotation.y += dt * 0.006;
      emitMat.uniforms.uPixelRatio.value = nextRatio;
    },
    setFilter(idx) {
      emitMat.uniforms.uFilter.value = idx;
    },
    dispose() {
      points.geometry.dispose();
      emitMat.dispose();
    },
  };
}
