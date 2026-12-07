import * as THREE from 'three';
import type { OrtiumMode } from '../../types';

export interface SpaceDustRuntime {
  points: THREE.Points;
  update: (elapsed: number, mode: OrtiumMode, pixelRatio: number, cameraPos: THREE.Vector3) => void;
  dispose: () => void;
}

const MODE_DUST_TINT: Record<OrtiumMode, THREE.Color> = {
  observatory: new THREE.Color('#B8CEF0'),
  system: new THREE.Color('#F2DFBE'),
  vault: new THREE.Color('#DEC8A8'),
};

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createSpaceDustLayer(pixelRatio: number): SpaceDustRuntime {
  const rand = mulberry32(9041);
  const count = 420;
  const boxSize = 120;

  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);

  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = (rand() - 0.5) * boxSize;
    positions[i * 3 + 1] = (rand() - 0.5) * boxSize;
    positions[i * 3 + 2] = (rand() - 0.5) * boxSize;
    sizes[i] = 1.15 + rand() * 1.9;
    phases[i] = rand() * Math.PI * 2;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uCameraPos: { value: new THREE.Vector3() },
      uBoxSize: { value: boxSize },
      uTint: { value: MODE_DUST_TINT.observatory.clone() },
    },
    vertexShader: /* glsl */ `
      attribute float aSize;
      attribute float aPhase;
      varying float vAlpha;
      uniform float uTime;
      uniform float uPixelRatio;
      uniform vec3 uCameraPos;
      uniform float uBoxSize;

      void main() {
        float halfBox = uBoxSize * 0.5;
        vec3 drift = vec3(
          sin(uTime * 0.08 + aPhase) * 1.4,
          cos(uTime * 0.06 + aPhase * 1.3) * 1.1,
          sin(uTime * 0.07 - aPhase) * 1.4
        );
        // Toroidal GPU wrap centered around the camera for infinite zero-GC micro-parallax
        vec3 rel = mod((position + drift) - uCameraPos + halfBox, uBoxSize) - halfBox;
        vec3 worldPos = uCameraPos + rel;
        float dist = length(rel);
        float nearFade = smoothstep(4.5, 16.0, dist);
        float farFade = smoothstep(halfBox * 0.96, halfBox * 0.44, dist);
        float twinkle = 0.72 + 0.28 * sin(uTime * 0.9 + aPhase * 3.1);
        vAlpha = nearFade * farFade * twinkle * 0.24;

        vec4 mv = modelViewMatrix * vec4(worldPos, 1.0);
        gl_PointSize = clamp(aSize * uPixelRatio * (46.0 / max(8.0, -mv.z)), 1.0, 4.5);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vAlpha;
      uniform vec3 uTint;
      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float r = length(uv) * 2.0;
        if (r > 1.0) discard;
        float soft = exp(-r * r * 4.2);
        gl_FragColor = vec4(uTint, soft * vAlpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;

  return {
    points,
    update(elapsed, mode, nextPixelRatio, cameraPos) {
      mat.uniforms.uTime.value = elapsed;
      mat.uniforms.uPixelRatio.value = nextPixelRatio;
      mat.uniforms.uCameraPos.value.copy(cameraPos);
      mat.uniforms.uTint.value.lerp(MODE_DUST_TINT[mode], 0.05);
    },
    dispose() {
      geo.dispose();
      mat.dispose();
    },
  };
}
