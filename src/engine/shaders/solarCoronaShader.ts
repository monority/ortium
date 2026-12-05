import * as THREE from 'three';

const PROMINENCE_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - wp.xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const PROMINENCE_FRAG = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  uniform float uTime;
  uniform float uPhase;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise2(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    // Taper smoothly into the photosphere at both arch footpoints
    float archMask = sin(vUv.x * 3.14159265);
    float edgeSoft = pow(abs(dot(normalize(vNormalWorld), normalize(vViewDir))), 1.15);

    // Directional flowing plasma filaments along the magnetic flux tube
    float flow1 = noise2(vec2(vUv.x * 11.0 - uTime * 0.55 + uPhase, vUv.y * 5.0));
    float flow2 = noise2(vec2(vUv.x * 22.0 + uTime * 0.35 - uPhase, vUv.y * 9.0));
    float strand = clamp(flow1 * 0.65 + flow2 * 0.45, 0.0, 1.0);

    float intensity = pow(archMask, 0.72) * edgeSoft * (0.42 + 0.85 * strand);
    if (intensity < 0.02) discard;

    vec3 plasmaCol = mix(vec3(1.0, 0.28, 0.07), vec3(1.0, 0.88, 0.56), smoothstep(0.32, 0.92, strand));
    gl_FragColor = vec4(plasmaCol * 1.45, clamp(intensity * 0.76, 0.0, 0.88));
  }
`;

export function createSolarProminenceMaterial(phase = 0): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: PROMINENCE_VERT,
    fragmentShader: PROMINENCE_FRAG,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPhase: { value: phase },
    },
  });
}

const CORONA_VERT = /* glsl */ `
  varying vec2 vUv;
  uniform float uScale;

  void main() {
    vUv = uv;
    // View-aligned spherical billboard centered on Sol
    vec4 mvCenter = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    mvCenter.xy += position.xy * uScale;
    gl_Position = projectionMatrix * mvCenter;
  }
`;

const CORONA_FRAG = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime;

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    if (r > 1.0) discard;

    float ang = atan(p.y, p.x);

    // Coronagraph-style helmet streamers & polar solar plumes
    float s1 = 0.5 + 0.5 * sin(ang * 4.0 + uTime * 0.09);
    float s2 = 0.5 + 0.5 * sin(ang * 9.0 - uTime * 0.14 + 1.3);
    float s3 = 0.5 + 0.5 * sin(ang * 17.0 + uTime * 0.21 - 0.7);
    float s4 = 0.5 + 0.5 * sin(ang * 29.0 - uTime * 0.18 + 2.4);

    // Stronger equatorial helmet streamers along horizontal axis
    float equatorial = 0.72 + 0.38 * pow(abs(cos(ang)), 1.6);
    float rays = (s1 * 0.42 + s2 * 0.30 + s3 * 0.18 + s4 * 0.10) * equatorial;

    // Smooth radial falloff peaking around the solar limb (r ~ 0.34)
    float innerMask = smoothstep(0.24, 0.38, r);
    float coreHalo = exp(-max(0.0, r - 0.30) * 5.8);
    float streamerReach = exp(-max(0.0, r - 0.32) * (3.1 - rays * 1.15));
    float outerFade = smoothstep(1.0, 0.62, r);

    float glow = (coreHalo * 0.72 + streamerReach * rays * 0.58) * outerFade * (0.35 + 0.65 * innerMask);
    if (glow < 0.008) discard;

    vec3 col = mix(vec3(1.0, 0.56, 0.20), vec3(1.0, 0.91, 0.72), clamp(coreHalo * 1.15, 0.0, 1.0));
    gl_FragColor = vec4(col * 1.15, clamp(glow * 0.62, 0.0, 0.85));
  }
`;

export function createRadialCoronaMaterial(worldScale: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: CORONA_VERT,
    fragmentShader: CORONA_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uScale: { value: worldScale },
    },
  });
}
