import * as THREE from 'three';

const STELLAR_CORONA_VERT = /* glsl */ `
  varying vec2 vUv;
  varying float vProximity;
  uniform float uScale;

  void main() {
    vUv = uv;
    vec4 mvCenter = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    float dist = max(1.0, -mvCenter.z);
    // Fade radial stellar corona smoothly in during close-up inspection; zero clutter in wide view
    vProximity = smoothstep(82.0, 22.0, dist);
    mvCenter.xy += position.xy * uScale;
    gl_Position = projectionMatrix * mvCenter;
  }
`;

const STELLAR_CORONA_FRAG = /* glsl */ `
  varying vec2 vUv;
  varying float vProximity;

  uniform float uTime;
  uniform float uPhase;
  uniform vec3 uCoreColor;
  uniform vec3 uEdgeColor;

  void main() {
    if (vProximity < 0.01) discard;
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    if (r > 1.0) discard;

    float ang = atan(p.y, p.x);
    float s1 = 0.5 + 0.5 * sin(ang * 5.0 + uTime * 0.14 + uPhase);
    float s2 = 0.5 + 0.5 * sin(ang * 11.0 - uTime * 0.21 + uPhase * 1.7);
    float s3 = 0.5 + 0.5 * sin(ang * 21.0 + uTime * 0.28 - uPhase * 0.9);
    float rays = s1 * 0.45 + s2 * 0.35 + s3 * 0.20;

    float coreHalo = exp(-max(0.0, r - 0.34) * 6.4);
    float streamers = exp(-max(0.0, r - 0.34) * (3.4 - rays * 1.25)) * rays;
    float outerFade = smoothstep(1.0, 0.58, r);
    float glow = (coreHalo * 0.62 + streamers * 0.48) * outerFade * vProximity;
    if (glow < 0.008) discard;

    vec3 col = mix(uEdgeColor, uCoreColor, clamp(coreHalo * 1.1, 0.0, 1.0));
    gl_FragColor = vec4(col * 1.1, clamp(glow * 0.58, 0.0, 0.82));
  }
`;

export function createStellarCoronaMaterial(
  coreHex: string,
  edgeHex: string,
  worldScale: number,
  phase: number,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: STELLAR_CORONA_VERT,
    fragmentShader: STELLAR_CORONA_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPhase: { value: phase },
      uScale: { value: worldScale },
      uCoreColor: { value: new THREE.Color(coreHex) },
      uEdgeColor: { value: new THREE.Color(edgeHex) },
    },
  });
}
