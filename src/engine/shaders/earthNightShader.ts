import * as THREE from 'three';

const EARTH_NIGHT_VERT = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec3 vLocalDir;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vLocalDir = normalize(position);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const EARTH_NIGHT_FRAG = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec3 vLocalDir;
  varying vec2 vUv;

  uniform vec3 uSunPos;
  uniform sampler2D uLandMask;
  uniform float uHasLandMask;

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    float a = mix(hash31(i), hash31(i + vec3(1,0,0)), f.x);
    float b = mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x);
    float c = mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x);
    float d = mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x);
    return mix(mix(a, b, f.y), mix(c, d, f.y), f.z);
  }

  void main() {
    vec3 sunDir = normalize(uSunPos - vWorldPos);
    float ndotl = dot(normalize(vWorldNormal), sunDir);

    // Warm Rayleigh sunset & civil twilight band along the day/night terminator
    float terminator = exp(-pow((ndotl + 0.025) * 8.2, 2.0));
    vec3 sunset = mix(vec3(0.98, 0.42, 0.16), vec3(0.65, 0.34, 0.52), smoothstep(0.06, -0.14, ndotl));
    vec3 twilightGlow = sunset * terminator * 0.34;

    // Sample pixel-aligned NASA land mask so city lights strictly stay on continents
    float land = 1.0;
    float coastBoost = 1.0;
    if (uHasLandMask > 0.5) {
      float center = texture2D(uLandMask, vUv).r;
      float avg = (
        texture2D(uLandMask, vUv + vec2(0.004, 0.0)).r +
        texture2D(uLandMask, vUv - vec2(0.004, 0.0)).r +
        texture2D(uLandMask, vUv + vec2(0.0, 0.006)).r +
        texture2D(uLandMask, vUv - vec2(0.0, 0.006)).r
      ) * 0.25;
      land = smoothstep(0.45, 0.78, center);
      // Higher urban density near real coastlines
      coastBoost = 1.0 + (1.0 - avg) * 1.45;
    }

    float nightMask = smoothstep(0.02, -0.24, ndotl);
    float latFade = 1.0 - smoothstep(0.60, 0.84, abs(vLocalDir.y));

    float metro = smoothstep(0.44, 0.68, noise3(vLocalDir * 7.5 + vec3(1.4, -0.5, 0.8)));
    float hubs = pow(noise3(vLocalDir * 44.0), 4.8);
    float roads = pow(noise3(vLocalDir * 98.0), 6.2) * 0.55;
    float cityDensity = (hubs * 1.35 + roads) * metro * coastBoost * land;

    vec3 cityTint = mix(vec3(1.0, 0.72, 0.34), vec3(1.0, 0.88, 0.66), clamp(hubs * 2.2, 0.0, 1.0));
    vec3 cityGlow = cityTint * cityDensity * nightMask * latFade * 2.6;

    vec3 outCol = twilightGlow + cityGlow;
    float alpha = clamp(length(outCol), 0.0, 0.94);
    if (alpha < 0.015) discard;

    gl_FragColor = vec4(outCol, alpha);
  }
`;

export function createEarthNightMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: EARTH_NIGHT_VERT,
    fragmentShader: EARTH_NIGHT_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uSunPos: { value: new THREE.Vector3(0, 0, 0) },
      uLandMask: { value: null },
      uHasLandMask: { value: 0 },
    },
  });
}
