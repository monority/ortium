import * as THREE from 'three';

const DISK_VERT = /* glsl */ `
  varying vec2 vLocalPos;
  void main() {
    vLocalPos = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const DISK_FRAG = /* glsl */ `
  varying vec2 vLocalPos;
  uniform float uInner;
  uniform float uOuter;
  uniform float uTime;
  uniform vec3 uColorInner;
  uniform vec3 uColorOuter;

  void main() {
    float r = length(vLocalPos);
    float t = clamp((r - uInner) / max(0.001, uOuter - uInner), 0.0, 1.0);
    float ang = atan(vLocalPos.y, vLocalPos.x);

    float fade = smoothstep(0.0, 0.14, t) * smoothstep(1.0, 0.18, t);
    float bands = 0.68 + 0.20 * sin(t * 26.0 - uTime * 0.15) + 0.12 * sin(t * 62.0 + ang * 2.0);
    float spiral = 0.78 + 0.22 * sin(ang * 3.0 - t * 11.0 + uTime * 0.22);

    float alpha = fade * bands * spiral * 0.34;
    if (alpha < 0.01) discard;
    vec3 col = mix(uColorInner, uColorOuter, t);
    gl_FragColor = vec4(col, alpha);
  }
`;

export function createDebrisDiskMaterial(
  innerRadius: number,
  outerRadius: number,
  innerHex: string,
  outerHex: string,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: DISK_VERT,
    fragmentShader: DISK_FRAG,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uInner: { value: innerRadius },
      uOuter: { value: outerRadius },
      uTime: { value: 0 },
      uColorInner: { value: new THREE.Color(innerHex) },
      uColorOuter: { value: new THREE.Color(outerHex) },
    },
  });
}

const SHELL_VERT = /* glsl */ `
  varying vec3 vLocalDir;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  void main() {
    vLocalDir = normalize(position);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - wp.xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SHELL_FRAG = /* glsl */ `
  varying vec3 vLocalDir;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  uniform float uTime;
  uniform vec3 uColorInner;
  uniform vec3 uColorOuter;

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
    float ndotv = abs(dot(normalize(vNormalWorld), normalize(vViewDir)));
    float limb = pow(clamp(1.0 - ndotv, 0.0, 1.0), 1.6) * smoothstep(0.0, 0.25, ndotv);

    vec3 p = vLocalDir * 3.2 + vec3(uTime * 0.04, -uTime * 0.025, uTime * 0.03);
    float plume = noise3(p) * 0.65 + noise3(p * 2.3 - uTime * 0.05) * 0.35;
    float alpha = limb * smoothstep(0.28, 0.85, plume) * 0.34;
    if (alpha < 0.01) discard;

    vec3 col = mix(uColorOuter, uColorInner, plume);
    gl_FragColor = vec4(col, alpha);
  }
`;

export function createDustEnvelopeMaterial(
  innerHex: string,
  outerHex: string,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: SHELL_VERT,
    fragmentShader: SHELL_FRAG,
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uColorInner: { value: new THREE.Color(innerHex) },
      uColorOuter: { value: new THREE.Color(outerHex) },
    },
  });
}

const EXO_VERT = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying vec3 vLocalDir;

  void main() {
    vLocalDir = normalize(position);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const EXO_FRAG = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying vec3 vLocalDir;

  uniform vec3 uHostStarPos;

  void main() {
    vec3 toStar = normalize(uHostStarPos - vWorldPos);
    vec3 n = normalize(vNormalWorld);
    float ndotl = dot(n, toStar);
    float day = smoothstep(-0.12, 0.72, ndotl);
    float twilight = exp(-pow((ndotl + 0.02) * 7.0, 2.0));

    float band = 0.5 + 0.5 * sin(vLocalDir.y * 9.0 + sin(vLocalDir.x * 7.0));
    vec3 rockDay = mix(vec3(0.56, 0.28, 0.20), vec3(0.84, 0.48, 0.32), band);
    vec3 nightSide = vec3(0.05, 0.04, 0.06);
    vec3 rimGlow = vec3(0.95, 0.42, 0.24) * twilight * 0.45;

    vec3 col = mix(nightSide, rockDay * 1.15, day) + rimGlow;
    gl_FragColor = vec4(col, 1.0);
  }
`;

export function createExoplanetSurfaceMaterial(hostStarPos: [number, number, number]): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: EXO_VERT,
    fragmentShader: EXO_FRAG,
    uniforms: {
      uHostStarPos: { value: new THREE.Vector3(...hostStarPos) },
    },
  });
}
