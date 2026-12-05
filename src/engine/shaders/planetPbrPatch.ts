import * as THREE from 'three';
import type { PlanetSpec } from '../../data/celestialCatalog';

export interface PlanetPbrUniforms {
  uLumenTime: { value: number };
  uLumenSunPos: { value: THREE.Vector3 };
  uLumenPlanetCenter: { value: THREE.Vector3 };
  uLumenRingNormal: { value: THREE.Vector3 };
  uLumenRingInner: { value: number };
  uLumenRingOuter: { value: number };
  uLumenHasRings: { value: number };
  uLumenCassini: { value: number };
  uLumenIsEarth: { value: number };
  uLumenIsGas: { value: number };
  uLumenDetailStrength: { value: number };
}

const GLSL_NOISE_HELPERS = /* glsl */ `
  uniform float uLumenTime;
  uniform vec3 uLumenSunPos;
  uniform vec3 uLumenPlanetCenter;
  uniform vec3 uLumenRingNormal;
  uniform float uLumenRingInner;
  uniform float uLumenRingOuter;
  uniform float uLumenHasRings;
  uniform float uLumenCassini;
  uniform float uLumenIsEarth;
  uniform float uLumenIsGas;
  uniform float uLumenDetailStrength;

  varying vec3 vLumenWorldPos;
  varying vec3 vLumenLocalDir;

  float lmHash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float lmNoise3(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    float a = mix(lmHash31(i), lmHash31(i + vec3(1.0, 0.0, 0.0)), f.x);
    float b = mix(lmHash31(i + vec3(0.0, 1.0, 0.0)), lmHash31(i + vec3(1.0, 1.0, 0.0)), f.x);
    float c = mix(lmHash31(i + vec3(0.0, 0.0, 1.0)), lmHash31(i + vec3(1.0, 0.0, 1.0)), f.x);
    float d = mix(lmHash31(i + vec3(0.0, 1.0, 1.0)), lmHash31(i + vec3(1.0, 1.0, 1.0)), f.x);
    return mix(mix(a, b, f.y), mix(c, d, f.y), f.z);
  }

  float lmRingShadow(vec3 worldPos) {
    vec3 toSun = normalize(uLumenSunPos - worldPos);
    vec3 n = normalize(uLumenRingNormal);
    float denom = dot(toSun, n);
    if (abs(denom) < 0.0005) return 1.0;

    vec3 rel = worldPos - uLumenPlanetCenter;
    float t = -dot(rel, n) / denom;
    if (t <= 0.0) return 1.0;

    float r = length(rel + toSun * t);
    float span = max(0.001, uLumenRingOuter - uLumenRingInner);
    float rt = (r - uLumenRingInner) / span;
    if (rt <= -0.02 || rt >= 1.02) return 1.0;

    float edge = smoothstep(-0.015, 0.04, rt) * smoothstep(1.015, 0.95, rt);
    float cRing = smoothstep(0.0, 0.22, rt) * 0.42;
    float bRing = smoothstep(0.18, 0.26, rt) * (1.0 - smoothstep(0.56, 0.60, rt)) * 0.92;
    float aRing = smoothstep(0.63, 0.68, rt) * (1.0 - smoothstep(0.92, 0.98, rt)) * 0.68;
    float ringlets = 0.86 + 0.14 * sin(rt * 110.0);

    float cassini = 1.0 - uLumenCassini * smoothstep(0.042, 0.012, abs(rt - 0.615));
    float encke = 1.0 - (uLumenCassini * 0.72) * smoothstep(0.014, 0.004, abs(rt - 0.855));

    float opticalDepth = clamp((cRing + bRing + aRing) * ringlets * edge * cassini * encke, 0.0, 0.9);
    return 1.0 - opticalDepth * 0.84;
  }
`;

export function applyPlanetPbrPatch(
  material: THREE.MeshStandardMaterial,
  spec: PlanetSpec,
): PlanetPbrUniforms {
  const isGas =
    spec.id === 'jupiter' || spec.id === 'saturn' || spec.id === 'uranus' || spec.id === 'neptune';
  const hasRings = Boolean(spec.hasRings && spec.ringInnerRatio && spec.ringOuterRatio);

  const detailStrength =
    spec.id === 'mercury' || spec.id === 'mars'
      ? 0.14
      : spec.id === 'earth'
        ? 0.08
        : isGas
          ? 0.075
          : 0.06;

  const uniforms: PlanetPbrUniforms = {
    uLumenTime: { value: 0 },
    uLumenSunPos: { value: new THREE.Vector3(0, 0, 0) },
    uLumenPlanetCenter: { value: new THREE.Vector3() },
    uLumenRingNormal: { value: new THREE.Vector3(0, 1, 0) },
    uLumenRingInner: { value: hasRings ? spec.radius * (spec.ringInnerRatio ?? 1.32) : 0 },
    uLumenRingOuter: { value: hasRings ? spec.radius * (spec.ringOuterRatio ?? 2.48) : 0 },
    uLumenHasRings: { value: hasRings ? 1 : 0 },
    uLumenCassini: { value: spec.id === 'saturn' ? 0.95 : 0.35 },
    uLumenIsEarth: { value: spec.id === 'earth' ? 1 : 0 },
    uLumenIsGas: { value: isGas ? 1 : 0 },
    uLumenDetailStrength: { value: detailStrength },
  };

  material.customProgramCacheKey = () =>
    `lumen_pbr_${hasRings ? 'ring' : 'std'}_${spec.id === 'earth' ? 'earth' : isGas ? 'gas' : 'rock'}`;

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vLumenWorldPos;
        varying vec3 vLumenLocalDir;`,
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
        vLumenWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vLumenLocalDir = normalize(position);`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${GLSL_NOISE_HELPERS}`)
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        vec3 lmDir = normalize(vLumenLocalDir);
        if (uLumenIsGas > 0.5) {
          // Subtle zonal jet shear micro-detail for gas & ice giants
          vec3 zp = vec3(lmDir.x * 16.0 + uLumenTime * 0.04, lmDir.y * 54.0, lmDir.z * 16.0);
          float streak = lmNoise3(zp) * 0.65 + lmNoise3(zp * 2.4) * 0.35 - 0.5;
          diffuseColor.rgb *= 1.0 + streak * uLumenDetailStrength * 1.45;
        } else {
          // Crisp high-frequency tri-planar rock/terrain grain visible on close inspection
          float g1 = lmNoise3(lmDir * 36.0);
          float g2 = lmNoise3(lmDir * 94.0);
          float micro = (g1 * 0.62 + g2 * 0.38 - 0.5) * uLumenDetailStrength;
          diffuseColor.rgb *= 1.0 + micro;
        }
        if (uLumenIsEarth > 0.5) {
          // Soft cloud shadow projected onto Earth's sunlit surface
          vec3 cp = vec3(lmDir.x * 2.6, lmDir.y * 4.4, lmDir.z * 2.6) + vec3(uLumenTime * 0.014, 0.0, -uLumenTime * 0.009);
          float cSwirl = lmNoise3(cp * 0.85);
          float cDeck = lmNoise3(cp + vec3(cSwirl * 1.1, cSwirl * 0.35, -cSwirl * 0.9));
          float cShadow = smoothstep(0.52, 0.80, cDeck) * 0.22;
          diffuseColor.rgb *= (1.0 - cShadow);
        }`,
      )
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        if (uLumenHasRings > 0.5) {
          float rShad = lmRingShadow(vLumenWorldPos);
          reflectedLight.directDiffuse *= rShad;
          reflectedLight.directSpecular *= rShad;
        }`,
      );
  };

  return uniforms;
}
