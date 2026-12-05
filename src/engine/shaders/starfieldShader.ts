import * as THREE from 'three';

const STARFIELD_VERT = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute float aBrightness;
  varying vec3 vColor;
  varying float vBrightness;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uIntensity;

  void main() {
    vColor = color;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    float dist = max(18.0, -mvPos.z);

    float twinkleAmp = 0.025 + 0.05 * clamp(aBrightness, 0.0, 1.0);
    float twinkle = (1.0 - twinkleAmp) + twinkleAmp * sin(uTime * 1.15 + aPhase * 6.2831);
    vBrightness = aBrightness * twinkle * uIntensity;

    // Razor-sharp native-resolution sub-pixel / 0.85-2.35px pinpoint stars (zero blurry puffs)
    float pt = (aSize * uPixelRatio * 220.0) / dist;
    gl_PointSize = clamp(pt, 0.85 * uPixelRatio, 2.4 * uPixelRatio);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const STARFIELD_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vBrightness;
  uniform float uFilter;

  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float r2 = dot(p, p);
    if (r2 > 1.0) discard;

    float r = sqrt(r2);
    float core = exp(-r2 * 38.0);
    float wing = exp(-r * 9.0) * 0.14;
    float edgeFade = 1.0 - smoothstep(0.70, 1.0, r);
    float energy = (core + wing) * edgeFade * vBrightness;
    if (energy < 0.007) discard;

    vec3 baseCol = vColor;
    if (uFilter > 0.5 && uFilter < 1.5) {
      baseCol = mix(baseCol, vec3(1.0, 0.78, 0.50), 0.42);
    } else if (uFilter >= 1.5) {
      baseCol = mix(baseCol, vec3(0.74, 0.86, 1.0), 0.34);
    }

    // Only brightest gems enter linear HDR (>1.2) for silky 16-bit HalfFloat bloom
    vec3 col = mix(baseCol, vec3(1.0), core * 0.84) * (0.94 + smoothstep(0.62, 1.0, vBrightness) * 0.82);
    gl_FragColor = vec4(col, clamp(energy, 0.0, 1.0));
  }
`;

export function createStarfieldMaterial(pixelRatio: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: STARFIELD_VERT,
    fragmentShader: STARFIELD_FRAG,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uIntensity: { value: 1.0 },
      uFilter: { value: 0.0 },
    },
  });
}
