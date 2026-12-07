import * as THREE from 'three';
import {
  createMicroParticleDustMaterial,
  createMicroParticleEmissionMaterial,
} from '../../shaders/deepSkyParticleShader';

export interface Andromeda3DRuntime {
  group: THREE.Group;
  update: (dt: number, elapsed: number, pixelRatio: number) => void;
  setFilter: (filterIndex: number) => void;
  dispose: () => void;
}

function makeRng(initial: number) {
  let seed = initial >>> 0;
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };
}

function gauss(rand: () => number): number {
  return (rand() + rand() + rand() - 1.5) * 1.15;
}

export function buildAndromeda3D(
  visualRadius: number,
  pixelRatio: number,
  isSoftwareGl: boolean,
): Andromeda3DRuntime {
  const group = new THREE.Group();
  const spinGroup = new THREE.Group();
  // Authentic 77-degree oblique inclination & galactic sky roll
  spinGroup.rotation.set(1.18, 0.24, -0.58);
  group.add(spinGroup);

  const rand = makeRng(3103101);
  const starCount = isSoftwareGl ? 9500 : 28000;
  const pos = new Float32Array(starCount * 3);
  const col = new Float32Array(starCount * 3);
  const sizes = new Float32Array(starCount);
  const alphas = new Float32Array(starCount);
  const kinds = new Float32Array(starCount);

  const bulgeEnd = Math.floor(starCount * 0.22);
  const armsEnd = Math.floor(starCount * 0.90);
  const satEnd = Math.floor(starCount * 0.96);

  for (let i = 0; i < starCount; i += 1) {
    const i3 = i * 3;
    if (i < bulgeEnd) {
      // 1. Dense triaxial warm golden-ivory galactic nucleus & bulge
      const rNorm = Math.pow(rand(), 2.35) * 0.34;
      const u = rand() * 2 - 1;
      const th = rand() * Math.PI * 2;
      const s = Math.sqrt(Math.max(0, 1 - u * u));
      const r = rNorm * visualRadius;
      pos[i3] = r * s * Math.cos(th) * 1.12;
      pos[i3 + 1] = r * u * 0.54;
      pos[i3 + 2] = r * s * Math.sin(th) * 0.94;

      const hot = Math.max(0, 1 - rNorm * 3.1);
      col[i3] = 1.0;
      col[i3 + 1] = 0.86 + hot * 0.12;
      col[i3 + 2] = 0.62 + hot * 0.26;
      const isMist = rand() < 0.26;
      kinds[i] = isMist ? 1.0 : 0.0;
      sizes[i] = isMist ? 1.45 + rand() * 1.35 : 0.42 + Math.pow(rand(), 3.2) * 1.35;
      alphas[i] = isMist ? 0.065 + hot * 0.075 : 0.22 + hot * 0.56 + Math.pow(rand(), 3.5) * 0.28;
    } else if (i < armsEnd) {
      // 2. Two sweeping 3D logarithmic spiral arms + faint inter-arm disk + rose H-II star-forming knots
      const arm = i % 2;
      const rNorm = 0.11 + Math.pow(rand(), 1.25) * 0.92;
      const r = rNorm * visualRadius;
      const isInterArm = rand() < 0.24;
      const spread = isInterArm ? Math.PI : (0.16 + rNorm * 0.34) * gauss(rand);
      const ang = arm * Math.PI + Math.log(rNorm) * 4.25 + spread;
      // Realistic subtle 3D galactic disk thickness + gentle outer S-warp
      const diskH = (0.048 * Math.exp(-rNorm * 1.7) + 0.014) * visualRadius;
      const warpY = Math.sin(ang) * Math.pow(rNorm, 2.4) * visualRadius * 0.045;
      pos[i3] = Math.cos(ang) * r;
      pos[i3 + 1] = gauss(rand) * diskH + warpY;
      pos[i3 + 2] = Math.sin(ang) * r;

      const isH2Knot = !isInterArm && rNorm > 0.28 && rNorm < 0.86 && rand() < 0.032;
      const isMist = !isH2Knot && rand() < 0.22;
      if (isH2Knot) {
        col[i3] = 0.92; col[i3 + 1] = 0.34; col[i3 + 2] = 0.46;
        kinds[i] = 1.0;
        sizes[i] = 1.15 + rand() * 1.05;
        alphas[i] = 0.14 + rand() * 0.12;
      } else {
        const blueMix = THREE.MathUtils.clamp((rNorm - 0.18) * 1.35, 0, 1);
        const jitter = (rand() - 0.5) * 0.12;
        col[i3] = THREE.MathUtils.clamp(THREE.MathUtils.lerp(0.98, 0.56, blueMix) + jitter, 0.4, 1.0);
        col[i3 + 1] = THREE.MathUtils.clamp(THREE.MathUtils.lerp(0.89, 0.77, blueMix) + jitter * 0.6, 0.5, 1.0);
        col[i3 + 2] = THREE.MathUtils.clamp(THREE.MathUtils.lerp(0.72, 1.00, blueMix), 0.55, 1.0);
        kinds[i] = isMist ? 1.0 : 0.0;
        const rimFade = Math.max(0.18, 1.0 - Math.pow(rNorm, 2.6) * 0.78);
        sizes[i] = isMist ? 1.55 + rand() * 1.55 : 0.36 + Math.pow(rand(), 3.4) * 1.32;
        alphas[i] = isMist
          ? (0.042 + rand() * 0.045) * rimFade * (isInterArm ? 0.55 : 1.0)
          : (0.18 + Math.pow(rand(), 2.8) * 0.68) * rimFade;
      }
    } else if (i < satEnd) {
      // 3. Authentic 3D companion satellite dwarf galaxies M32 & M110 nestled beside M31
      const isM32 = i < (armsEnd + satEnd) * 0.5;
      const cx = (isM32 ? 0.32 : -0.44) * visualRadius;
      const cy = (isM32 ? 0.24 : -0.28) * visualRadius;
      const cz = (isM32 ? 0.14 : -0.22) * visualRadius;
      const satR = Math.pow(rand(), 2.2) * visualRadius * (isM32 ? 0.10 : 0.15);
      const u = rand() * 2 - 1;
      const th = rand() * Math.PI * 2;
      const s = Math.sqrt(Math.max(0, 1 - u * u));
      pos[i3] = cx + satR * s * Math.cos(th);
      pos[i3 + 1] = cy + satR * u * 0.72;
      pos[i3 + 2] = cz + satR * s * Math.sin(th);
      col[i3] = 1.0; col[i3 + 1] = 0.90; col[i3 + 2] = 0.72;
      kinds[i] = rand() < 0.22 ? 1.0 : 0.0;
      sizes[i] = kinds[i] > 0.5 ? 1.05 + rand() * 0.6 : 0.35 + Math.pow(rand(), 3.0) * 0.85;
      alphas[i] = kinds[i] > 0.5 ? 0.075 : 0.26 + rand() * 0.42;
    } else {
      // 4. Ancient spherical Population-II 3D halo stars
      const r = (0.25 + Math.pow(rand(), 1.4) * 0.92) * visualRadius;
      const u = rand() * 2 - 1;
      const th = rand() * Math.PI * 2;
      const s = Math.sqrt(Math.max(0, 1 - u * u));
      pos[i3] = r * s * Math.cos(th);
      pos[i3 + 1] = r * u * 0.68;
      pos[i3 + 2] = r * s * Math.sin(th);
      col[i3] = 0.96; col[i3 + 1] = 0.89; col[i3 + 2] = 0.76;
      kinds[i] = 0.0;
      sizes[i] = 0.34 + Math.pow(rand(), 3.2) * 0.92;
      alphas[i] = 0.14 + rand() * 0.34;
    }
  }

  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  starGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  starGeo.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));
  starGeo.setAttribute('aKind', new THREE.BufferAttribute(kinds, 1));
  const starMat = createMicroParticleEmissionMaterial(pixelRatio, 0.58);
  const starPoints = new THREE.Points(starGeo, starMat);
  starPoints.renderOrder = 0;

  // 5. Real 3D absorbing dark spiral dust lanes hugging concave inner arm edges
  const dustCount = isSoftwareGl ? 1300 : 3800;
  const dPos = new Float32Array(dustCount * 3);
  const dSize = new Float32Array(dustCount);
  const dAlpha = new Float32Array(dustCount);
  for (let i = 0; i < dustCount; i += 1) {
    const i3 = i * 3;
    const arm = i % 2;
    const rNorm = 0.15 + Math.pow(rand(), 1.15) * 0.74;
    const r = rNorm * visualRadius;
    const ang = arm * Math.PI + Math.log(rNorm) * 4.25 - 0.30 + gauss(rand) * (0.09 + rNorm * 0.10);
    const warpY = Math.sin(ang) * Math.pow(rNorm, 2.4) * visualRadius * 0.045;
    dPos[i3] = Math.cos(ang) * r;
    dPos[i3 + 1] = gauss(rand) * visualRadius * 0.016 + warpY;
    dPos[i3 + 2] = Math.sin(ang) * r;
    dSize[i] = 1.25 + rand() * 1.45;
    dAlpha[i] = (0.24 + rand() * 0.24) * Math.min(1, rNorm * 3.0) * (1.0 - rNorm * 0.45);
  }

  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
  dustGeo.setAttribute('aSize', new THREE.BufferAttribute(dSize, 1));
  dustGeo.setAttribute('aAlpha', new THREE.BufferAttribute(dAlpha, 1));
  const dustMat = createMicroParticleDustMaterial(pixelRatio);
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  dustPoints.renderOrder = -1;

  spinGroup.add(dustPoints, starPoints);

  return {
    group,
    update(dt, _elapsed, nextRatio) {
      spinGroup.rotation.y += dt * 0.016;
      starMat.uniforms.uPixelRatio.value = nextRatio;
      dustMat.uniforms.uPixelRatio.value = nextRatio;
    },
    setFilter(filterIndex) {
      starMat.uniforms.uFilter.value = filterIndex;
      dustMat.uniforms.uFilter.value = filterIndex;
    },
    dispose() {
      starGeo.dispose();
      starMat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
    },
  };
}
