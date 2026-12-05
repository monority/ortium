import * as THREE from 'three';

const OPTICAL_HALO_VERT = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute float aBrightness;
  attribute float aSpike;

  varying vec3 vColor;
  varying float vBrightness;
  varying float vSpike;
  varying float vCloseFade;

  uniform float uTime;
  uniform float uPixelRatio;

  void main() {
    vColor = color;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    float dist = max(6.0, -mvPos.z);

    float twinkle = 0.94 + 0.06 * sin(uTime * 1.45 + aPhase * 6.2831);
    vCloseFade = smoothstep(12.0, 44.0, dist);
    vBrightness = aBrightness * twinkle;
    vSpike = aSpike;

    // Razor-sharp telescope optics: crisp diamond points from afar without bloated blobs
    float pt = (aSize * uPixelRatio * 290.0) / pow(dist, 0.94);
    gl_PointSize = clamp(pt, 4.0, 74.0);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const OPTICAL_HALO_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vBrightness;
  varying float vSpike;
  varying float vCloseFade;
  uniform float uFilter;

  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float r = length(p);
    if (r > 1.0) discard;

    // Surgical sub-pixel white-hot blackbody core + disciplined Airy ring (minimal fog)
    float pinpoint = exp(-r * r * 145.0) * 1.55;
    float airyRing = exp(-pow((r - 0.11) * 38.0, 2.0)) * 0.12 * vSpike;
    float spectralCorona = exp(-r * 9.6) * 0.24;
    float outerVeil = exp(-r * 4.4) * 0.024;

    // Hairline 4-point space-telescope diffraction needles (tilted 14 deg) + subtle 45 deg secondary glint
    float c = 0.9703;
    float s = 0.2419;
    vec2 rp = vec2(p.x * c - p.y * s, p.x * s + p.y * c);
    float spikeH = exp(-abs(rp.y) * 86.0) * exp(-abs(rp.x) * 3.3);
    float spikeV = exp(-abs(rp.x) * 86.0) * exp(-abs(rp.y) * 3.3);
    float mainSpikes = (spikeH + spikeV) * vSpike * 0.64;

    vec2 dp = vec2((rp.x + rp.y) * 0.7071, (rp.y - rp.x) * 0.7071);
    float diagSpikes = (exp(-abs(dp.y) * 104.0) * exp(-abs(dp.x) * 6.0) + exp(-abs(dp.x) * 104.0) * exp(-abs(dp.y) * 6.0))
      * max(0.0, vSpike - 0.42) * 0.28;

    float edgeFade = 1.0 - smoothstep(0.66, 1.0, r);
    float totalSpikes = (mainSpikes + diagSpikes) * edgeFade * vCloseFade;

    float bodyGlow = (pinpoint * vCloseFade + (airyRing + spectralCorona) * (0.24 + 0.76 * vCloseFade) + outerVeil);
    float totalAlpha = clamp((bodyGlow + totalSpikes) * vBrightness, 0.0, 1.0);
    if (totalAlpha < 0.008) discard;

    vec3 baseCol = vColor;
    if (uFilter > 0.5 && uFilter < 1.5) {
      baseCol = mix(baseCol, vec3(1.0, 0.78, 0.52), 0.45);
    } else if (uFilter >= 1.5) {
      baseCol = mix(baseCol, vec3(0.76, 0.88, 1.0), 0.32);
    }

    vec3 prismTint = mix(baseCol, baseCol * vec3(1.08, 0.96, 0.90), smoothstep(0.18, 0.78, r) * vSpike);
    vec3 col = mix(prismTint, vec3(1.0), clamp(pinpoint * 0.82, 0.0, 0.94));
    // Linear HDR diamond core (>1.4) feeds silky 16-bit HalfFloat optical bloom
    col *= 1.0 + clamp(pinpoint, 0.0, 1.4) * (0.45 + 0.75 * vBrightness);
    gl_FragColor = vec4(col, totalAlpha);
  }
`;

export function createOpticalStarHaloMaterial(pixelRatio: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: OPTICAL_HALO_VERT,
    fragmentShader: OPTICAL_HALO_FRAG,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uFilter: { value: 0 },
    },
  });
}
