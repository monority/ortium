import * as THREE from 'three';
import { createGlobularStarMaterial } from '../../shaders/messierPhenomenaShader';
import { createOpticalStarHaloMaterial } from '../../shaders/opticalStarHaloShader';

export interface EmbeddedStarSpec {
  pos: [number, number, number];
  size: number;
  brightness: number;
  spike: number;
  rgb: [number, number, number];
}

export const TRAPEZIUM_STARS: ReadonlyArray<EmbeddedStarSpec> = [
  { pos: [-0.9, 0.55, 1.2], size: 2.8, brightness: 0.92, spike: 0.42, rgb: [0.68, 0.86, 1.0] },
  { pos: [1.05, 0.75, 0.6], size: 2.5, brightness: 0.84, spike: 0.34, rgb: [0.74, 0.88, 1.0] },
  { pos: [0.15, -0.95, 1.6], size: 3.1, brightness: 0.96, spike: 0.52, rgb: [0.64, 0.84, 1.0] },
  { pos: [-0.75, -0.45, -0.4], size: 2.2, brightness: 0.72, spike: 0.22, rgb: [0.82, 0.91, 1.0] },
];

export const PLEIADES_STARS: ReadonlyArray<EmbeddedStarSpec> = [
  { pos: [-1.4, -0.2, 2.2], size: 4.6, brightness: 0.98, spike: 0.72, rgb: [0.64, 0.84, 1.0] },
  { pos: [2.4, 3.2, 1.4], size: 4.0, brightness: 0.92, spike: 0.58, rgb: [0.62, 0.81, 1.0] },
  { pos: [4.8, 0.5, -0.8], size: 3.8, brightness: 0.88, spike: 0.52, rgb: [0.68, 0.86, 1.0] },
  { pos: [1.4, -3.2, 1.8], size: 3.9, brightness: 0.90, spike: 0.56, rgb: [0.66, 0.85, 1.0] },
  { pos: [3.8, 4.4, -1.2], size: 3.1, brightness: 0.78, spike: 0.38, rgb: [0.74, 0.89, 1.0] },
  { pos: [-4.8, -0.6, 0.9], size: 3.4, brightness: 0.82, spike: 0.44, rgb: [0.66, 0.82, 1.0] },
  { pos: [-5.1, 0.5, -1.6], size: 2.9, brightness: 0.74, spike: 0.32, rgb: [0.72, 0.87, 1.0] },
];

export function createEmbeddedStars(
  stars: ReadonlyArray<EmbeddedStarSpec>,
  pixelRatio: number,
): THREE.Points {
  const n = stars.length;
  const pos = new Float32Array(n * 3);
  const col = new Float32Array(n * 3);
  const size = new Float32Array(n);
  const phase = new Float32Array(n);
  const bright = new Float32Array(n);
  const spike = new Float32Array(n);

  stars.forEach((s, i) => {
    pos.set(s.pos, i * 3);
    col.set(s.rgb, i * 3);
    size[i] = s.size;
    phase[i] = i * 0.91;
    bright[i] = s.brightness;
    spike[i] = s.spike;
  });

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));
  geo.setAttribute('aBrightness', new THREE.BufferAttribute(bright, 1));
  geo.setAttribute('aSpike', new THREE.BufferAttribute(spike, 1));
  return new THREE.Points(geo, createOpticalStarHaloMaterial(pixelRatio));
}

export function createGlobularSwarm(
  radius: number,
  count: number,
  pixelRatio: number,
): THREE.Points {
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const size = new Float32Array(count);
  const bright = new Float32Array(count);
  let seed = 13137;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < count; i += 1) {
    // True King-profile dense core fading smoothly into sparse outer halo
    const r = Math.pow(rand(), 2.65) * radius;
    const u = rand() * 2 - 1;
    const theta = rand() * Math.PI * 2;
    const s = Math.sqrt(Math.max(0, 1 - u * u));
    pos[i * 3] = r * s * Math.cos(theta);
    pos[i * 3 + 1] = r * u;
    pos[i * 3 + 2] = r * s * Math.sin(theta);

    const roll = rand();
    if (roll > 0.87) {
      // Sapphire blue stragglers
      col[i * 3] = 0.70;
      col[i * 3 + 1] = 0.86;
      col[i * 3 + 2] = 1.0;
    } else if (roll > 0.45) {
      // Warm Population II ivory-gold subgiants
      col[i * 3] = 1.0;
      col[i * 3 + 1] = 0.90 - rand() * 0.1;
      col[i * 3 + 2] = 0.72 - rand() * 0.12;
    } else {
      // Ancient amber-red giants
      col[i * 3] = 1.0;
      col[i * 3 + 1] = 0.76 - rand() * 0.12;
      col[i * 3 + 2] = 0.48 - rand() * 0.12;
    }

    const coreFactor = 1 - r / radius;
    size[i] = 0.48 + Math.pow(rand(), 2.6) * 1.95 + coreFactor * 0.35;
    bright[i] = 0.32 + coreFactor * 0.68;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  geo.setAttribute('aBright', new THREE.BufferAttribute(bright, 1));
  return new THREE.Points(geo, createGlobularStarMaterial(pixelRatio));
}

export function createClusterDustStars(
  radius: number,
  count: number,
  seedInit: number,
  pixelRatio: number,
  blueTint = true,
): THREE.Points {
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const size = new Float32Array(count);
  const bright = new Float32Array(count);
  let seed = seedInit;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < count; i += 1) {
    const r = Math.pow(rand(), 1.4) * radius;
    const u = rand() * 2 - 1;
    const theta = rand() * Math.PI * 2;
    const s = Math.sqrt(Math.max(0, 1 - u * u));
    pos[i * 3] = r * s * Math.cos(theta);
    pos[i * 3 + 1] = r * u;
    pos[i * 3 + 2] = r * s * Math.sin(theta);
    col[i * 3] = blueTint ? 0.72 + rand() * 0.2 : 1.0;
    col[i * 3 + 1] = blueTint ? 0.85 + rand() * 0.12 : 0.86;
    col[i * 3 + 2] = blueTint ? 1.0 : 0.74;
    size[i] = 0.55 + rand() * 1.25;
    bright[i] = 0.28 + rand() * 0.52;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  geo.setAttribute('aBright', new THREE.BufferAttribute(bright, 1));
  return new THREE.Points(geo, createGlobularStarMaterial(pixelRatio));
}
