import * as THREE from 'three';

export interface ParticleSculptureRuntime {
  group: THREE.Group;
  update: (dt: number, elapsed: number, pixelRatio: number) => void;
  setFilter: (filterIndex: number) => void;
  dispose: () => void;
}

export function makeSeededRng(initial: number): () => number {
  let seed = initial >>> 0;
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };
}

export function sampleGauss(rand: () => number): number {
  return (rand() + rand() + rand() - 1.5) * 1.15;
}

export function buildEmissionPoints(
  pos: Float32Array,
  col: Float32Array,
  sizes: Float32Array,
  alphas: Float32Array,
  kinds: Float32Array,
  mat: THREE.ShaderMaterial,
): THREE.Points {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));
  geo.setAttribute('aKind', new THREE.BufferAttribute(kinds, 1));
  return new THREE.Points(geo, mat);
}

export function buildDustPoints(
  pos: Float32Array,
  sizes: Float32Array,
  alphas: Float32Array,
  mat: THREE.ShaderMaterial,
): THREE.Points {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));
  const pts = new THREE.Points(geo, mat);
  pts.renderOrder = -1;
  return pts;
}
