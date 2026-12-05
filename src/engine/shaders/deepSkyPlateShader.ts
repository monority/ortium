import * as THREE from 'three';

const PLATE_VERT = /* glsl */ `
  varying vec2 vUv;
  uniform float uScale;
  uniform float uDepthOffset;

  void main() {
    vUv = uv;
    // View-aligned spherical billboard with per-layer Z parallax offset for genuine 3D orbital depth
    vec4 mvCenter = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    mvCenter.z += uDepthOffset;
    mvCenter.xy += position.xy * uScale;
    gl_Position = projectionMatrix * mvCenter;
  }
`;

const PLATE_FRAG = /* glsl */ `
  varying vec2 vUv;

  uniform sampler2D uMap;
  uniform float uHasMap;
  uniform float uOpacity;
  uniform float uRotation;
  uniform float uTime;
  uniform float uDrift;
  uniform vec3 uTint;

  void main() {
    if (uHasMap < 0.5) discard;

    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    if (r > 0.98) discard;

    float ang = uRotation + uTime * uDrift;
    float c = cos(ang);
    float s = sin(ang);
    vec2 rotP = vec2(p.x * c - p.y * s, p.x * s + p.y * c);
    vec2 sampleUv = rotP * 0.5 + 0.5;
    if (sampleUv.x < 0.0 || sampleUv.x > 1.0 || sampleUv.y < 0.0 || sampleUv.y > 1.0) discard;

    vec3 raw = texture2D(uMap, sampleUv).rgb;
    // Strip dark JPEG noise floor cleanly so background melts into pure #000000 void
    vec3 clean = max(vec3(0.0), raw - vec3(0.036)) * 1.12;
    float lum = max(clean.r, max(clean.g, clean.b));
    if (lum < 0.006) discard;

    // Smooth circular edge feathering guaranteeing zero rectangular plate borders
    float edgeMask = smoothstep(0.96, 0.58, r);
    vec3 col = clean * uTint * edgeMask * uOpacity;
    gl_FragColor = vec4(col, clamp(lum * edgeMask * uOpacity, 0.0, 1.0));
  }
`;

export function createMessierPlateMaterial(params: {
  worldScale: number;
  depthOffset: number;
  opacity: number;
  rotation?: number;
  drift?: number;
  tintHex?: string;
}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: PLATE_VERT,
    fragmentShader: PLATE_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uMap: { value: null },
      uHasMap: { value: 0 },
      uScale: { value: params.worldScale },
      uDepthOffset: { value: params.depthOffset },
      uOpacity: { value: params.opacity },
      uRotation: { value: params.rotation ?? 0 },
      uTime: { value: 0 },
      uDrift: { value: params.drift ?? 0 },
      uTint: { value: new THREE.Color(params.tintHex ?? '#FFFFFF') },
    },
  });
}

const SLIM_JET_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SLIM_JET_FRAG = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime;

  void main() {
    // Needle-sharp relativistic beam along center of quad (vUv.x = 0.5)
    float radial = abs(vUv.x - 0.5) * 2.0;
    float core = exp(-radial * radial * 24.0);
    float taper = smoothstep(0.0, 0.06, vUv.y) * pow(1.0 - vUv.y, 1.85);
    float shock = 0.72 + 0.28 * sin(vUv.y * 34.0 - uTime * 11.0);
    float alpha = core * taper * shock * 0.72;
    if (alpha < 0.01) discard;

    vec3 col = mix(vec3(0.92, 0.98, 1.0), vec3(0.38, 0.76, 1.0), vUv.y);
    gl_FragColor = vec4(col * 1.4, alpha);
  }
`;

export function createSlimPulsarBeamMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: SLIM_JET_VERT,
    fragmentShader: SLIM_JET_FRAG,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
    },
  });
}
