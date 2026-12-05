import * as THREE from 'three';

const EARTH_CLOUD_VERT = /* glsl */ `
  varying vec3 vLocalPos;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;

  void main() {
    vLocalPos = normalize(position);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const EARTH_CLOUD_FRAG = /* glsl */ `
  varying vec3 vLocalPos;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;

  uniform float uTime;
  uniform vec3 uSunPos;

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    float n000 = hash31(i);
    float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
    float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
    float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
    float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
    float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
    float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
    float n111 = hash31(i + vec3(1.0, 1.0, 1.0));
    return mix(
      mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
      mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y),
      f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise3(p);
      p = p * 2.1 + vec3(1.4, -0.8, 1.1);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 p = vLocalPos;
    vec3 drift = vec3(uTime * 0.014, 0.0, -uTime * 0.009);
    // Stretch slightly along zonal trade winds and swirl cyclonic fronts
    vec3 q = vec3(p.x * 2.6, p.y * 4.4, p.z * 2.6) + drift;
    float swirl = fbm(q * 0.85);
    float deck = fbm(q + vec3(swirl * 1.35, swirl * 0.45, -swirl * 1.15));
    float density = smoothstep(0.49, 0.78, deck);
    if (density < 0.01) discard;

    vec3 sunDir = normalize(uSunPos - vWorldPos);
    float ndotl = dot(normalize(vNormalWorld), sunDir);
    float dayLight = smoothstep(-0.18, 0.35, ndotl);
    float twilight = smoothstep(-0.22, 0.04, ndotl) * (1.0 - smoothstep(0.04, 0.28, ndotl));

    vec3 cloudCol = mix(vec3(0.95, 0.97, 1.0), vec3(1.0, 0.68, 0.46), twilight * 0.55);
    float alpha = density * (0.06 + dayLight * 0.62);
    gl_FragColor = vec4(cloudCol * (0.14 + dayLight * 0.88), alpha);
  }
`;

export function createEarthCloudMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: EARTH_CLOUD_VERT,
    fragmentShader: EARTH_CLOUD_FRAG,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uSunPos: { value: new THREE.Vector3(0, 0, 0) },
    },
  });
}
