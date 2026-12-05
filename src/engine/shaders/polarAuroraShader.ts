import * as THREE from 'three';

const AURORA_VERT = /* glsl */ `
  varying vec3 vObjPos;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vObjPos = normalize(position);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const AURORA_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uIntensity;
  varying vec3 vObjPos;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  float waveCurtain(float lon, float lat, float t) {
    float a = sin(lon * 7.0 + t * 0.95 + sin(lon * 3.0 - t * 0.45) * 1.4);
    float b = sin(lon * 13.0 - t * 1.35 + lat * 12.0);
    float c = cos(lon * 5.0 + t * 0.55);
    return smoothstep(-0.15, 0.92, a * 0.5 + b * 0.32 + c * 0.28);
  }

  void main() {
    float absLat = abs(vObjPos.y);
    float poleSign = sign(vObjPos.y);
    float lon = atan(vObjPos.z, vObjPos.x);

    // Slight magnetic-pole eccentricity so the oval dances naturally
    float ovalCenter = 0.875 + 0.022 * sin(lon * 2.0 + poleSign * 1.1 + uTime * 0.25);
    float band = exp(-pow((absLat - ovalCenter) / 0.048, 2.0));
    if (band < 0.01) discard;

    float curtain = waveCurtain(lon + poleSign * 0.7, absLat, uTime);
    float shimmer = 0.65 + 0.35 * sin(lon * 19.0 - uTime * 2.2);

    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float limb = 0.45 + 0.55 * pow(1.0 - abs(dot(viewDir, normalize(vWorldNormal))), 1.4);

    // Slightly stronger glow over the night hemisphere
    vec3 sunDir = normalize(-vWorldPos);
    float nightBias = mix(0.55, 1.18, smoothstep(0.35, -0.35, dot(normalize(vWorldNormal), sunDir)));

    float alpha = band * curtain * shimmer * limb * nightBias * uIntensity;
    if (alpha < 0.008) discard;

    float altMix = smoothstep(0.84, 0.93, absLat);
    vec3 col = mix(uColorA, uColorB, altMix * 0.68);
    gl_FragColor = vec4(col * (1.15 + shimmer * 0.35), clamp(alpha, 0.0, 0.85));
  }
`;

export function createPolarAuroraMaterial(
  colorA: string,
  colorB: string,
  intensity = 0.68,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: AURORA_VERT,
    fragmentShader: AURORA_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color(colorA) },
      uColorB: { value: new THREE.Color(colorB) },
      uIntensity: { value: intensity },
    },
  });
}
