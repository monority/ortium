import * as THREE from 'three';

const ATMOSPHERE_VERT = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const ATMOSPHERE_FRAG = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  uniform vec3 uColor;
  uniform vec3 uSunsetColor;
  uniform vec3 uSunPos;
  uniform float uIntensity;
  uniform float uMieStrength;

  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    vec3 normal = normalize(vWorldNormal);
    vec3 sunDir = normalize(uSunPos - vWorldPos);

    // BackSide outer limb shell: sharp Rayleigh rim + backlit Mie forward scattering
    float fresnel = pow(clamp(1.0 + dot(viewDir, normal), 0.0, 1.0), 3.3);
    float ndotl = dot(normal, sunDir);
    float dayFactor = smoothstep(-0.34, 0.52, ndotl);
    float terminator = exp(-pow((ndotl + 0.06) * 5.2, 2.0));

    float miePhase = pow(clamp(dot(-viewDir, sunDir), 0.0, 1.0), 5.0) * uMieStrength;
    vec3 tint = mix(uColor, uSunsetColor, terminator * 0.42);
    float alpha = fresnel * (0.14 + 0.86 * dayFactor + miePhase * 0.65) * uIntensity;

    vec3 outCol = tint * (0.85 + 0.45 * dayFactor) + uSunsetColor * miePhase * 0.55;
    gl_FragColor = vec4(outCol, clamp(alpha, 0.0, 0.94));
  }
`;

const FRONT_HAZE_FRAG = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  uniform vec3 uColor;
  uniform vec3 uSunPos;
  uniform float uIntensity;

  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    vec3 normal = normalize(vWorldNormal);
    vec3 sunDir = normalize(uSunPos - vWorldPos);

    float rim = pow(clamp(1.0 - max(dot(viewDir, normal), 0.0), 0.0, 1.0), 3.6);
    float day = smoothstep(-0.18, 0.45, dot(normal, sunDir));
    float alpha = rim * day * uIntensity;
    if (alpha < 0.01) discard;

    gl_FragColor = vec4(uColor * (0.95 + 0.3 * day), clamp(alpha, 0.0, 0.72));
  }
`;

export function createAtmosphereMaterial(
  hexColor: string,
  intensity = 0.75,
  sunsetHex = '#FF8A4C',
  mieStrength = 0.45,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: ATMOSPHERE_VERT,
    fragmentShader: ATMOSPHERE_FRAG,
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color(hexColor) },
      uSunsetColor: { value: new THREE.Color(sunsetHex) },
      uSunPos: { value: new THREE.Vector3(0, 0, 0) },
      uIntensity: { value: intensity },
      uMieStrength: { value: mieStrength },
    },
  });
}

export function createFrontAtmosphereHazeMaterial(
  hexColor: string,
  intensity = 0.48,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: ATMOSPHERE_VERT,
    fragmentShader: FRONT_HAZE_FRAG,
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color(hexColor) },
      uSunPos: { value: new THREE.Vector3(0, 0, 0) },
      uIntensity: { value: intensity },
    },
  });
}

const RING_VERT = /* glsl */ `
  varying vec3 vLocalPos;
  varying vec3 vWorldPos;

  void main() {
    vLocalPos = position;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const RING_FRAG = /* glsl */ `
  varying vec3 vLocalPos;
  varying vec3 vWorldPos;

  uniform float uInnerRadius;
  uniform float uOuterRadius;
  uniform float uPlanetRadius;
  uniform vec3 uPlanetCenter;
  uniform vec3 uSunPos;
  uniform vec3 uTintA;
  uniform vec3 uTintB;
  uniform float uCassiniStrength;

  void main() {
    float r = length(vLocalPos.xy);
    float t = clamp((r - uInnerRadius) / max(0.001, uOuterRadius - uInnerRadius), 0.0, 1.0);

    // Cassini multi-zone optical profile: smoky C-ring, dense icy B-ring, A-ring, F-ring
    float cRing = smoothstep(0.0, 0.05, t) * (1.0 - smoothstep(0.18, 0.24, t)) * 0.36;
    float bRing = smoothstep(0.18, 0.25, t) * (1.0 - smoothstep(0.56, 0.60, t)) * 0.96;
    float aRing = smoothstep(0.63, 0.67, t) * (1.0 - smoothstep(0.92, 0.96, t)) * 0.72;
    float fRing = exp(-pow((t - 0.982) * 140.0, 2.0)) * 0.42 * uCassiniStrength;

    // Fine concentric icy ringlets
    float ringlets =
      0.72 +
      0.16 * sin(t * 95.0) +
      0.08 * sin(t * 235.0 + 1.2) +
      0.04 * sin(t * 480.0 - 0.7);
    float zoneDensity = mix(0.65, cRing + bRing + aRing, uCassiniStrength) * ringlets + fRing;

    float edgeFade = smoothstep(0.0, 0.04, t) * smoothstep(1.0, 0.96, t);
    float cassini = 1.0 - uCassiniStrength * smoothstep(0.042, 0.012, abs(t - 0.615));
    float encke = 1.0 - (uCassiniStrength * 0.85) * smoothstep(0.014, 0.004, abs(t - 0.855));
    float keeler = 1.0 - (uCassiniStrength * 0.65) * smoothstep(0.007, 0.002, abs(t - 0.928));

    // Analytic spherical shadow of the planet onto its ring plane
    vec3 toSun = normalize(uSunPos - vWorldPos);
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    vec3 rel = vWorldPos - uPlanetCenter;
    float proj = dot(rel, toSun);
    float shadow = 1.0;
    if (proj < 0.0) {
      vec3 perp = rel - toSun * proj;
      float distFromAxis = length(perp);
      shadow = smoothstep(uPlanetRadius * 0.96, uPlanetRadius * 1.04, distFromAxis);
      shadow = mix(0.06, 1.0, shadow);
    }

    // Icy Mie forward-scattering shimmer when backlit by Sol
    float forwardScatter = pow(clamp(dot(-viewDir, toSun), 0.0, 1.0), 4.0) * 0.38;
    float colorBand = clamp(0.3 + 0.4 * sin(t * 36.0) + (1.0 - bRing) * 0.35, 0.0, 1.0);
    vec3 col = mix(uTintA, uTintB, colorBand) * (1.0 + forwardScatter) * shadow;

    float alpha = clamp(zoneDensity * edgeFade * cassini * encke * keeler * 0.88, 0.0, 0.94);
    if (alpha < 0.015) discard;

    gl_FragColor = vec4(col, alpha);
  }
`;

export function createPlanetaryRingMaterial(params: {
  innerRadius: number;
  outerRadius: number;
  planetRadius: number;
  tintA: string;
  tintB: string;
  cassiniStrength: number;
}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: RING_VERT,
    fragmentShader: RING_FRAG,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uInnerRadius: { value: params.innerRadius },
      uOuterRadius: { value: params.outerRadius },
      uPlanetRadius: { value: params.planetRadius },
      uPlanetCenter: { value: new THREE.Vector3() },
      uSunPos: { value: new THREE.Vector3(0, 0, 0) },
      uTintA: { value: new THREE.Color(params.tintA) },
      uTintB: { value: new THREE.Color(params.tintB) },
      uCassiniStrength: { value: params.cassiniStrength },
    },
  });
}
