import * as THREE from 'three';

export interface PhotosphereOptions {
  cellScale?: number;
  speed?: number;
  limbPower?: number;
  contrast?: number;
  spotStrength?: number;
  faculaeStrength?: number;
  luminanceGain?: number;
  distanceFade?: boolean;
}

const PHOTOSPHERE_VERT = /* glsl */ `
  varying vec3 vLocalPos;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  uniform float uDistanceFade;

  void main() {
    vLocalPos = normalize(position);
    vec3 centerWorld = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
    float camDist = length(cameraPosition - centerWorld);
    float prox = mix(1.0, smoothstep(58.0, 26.0, camDist), uDistanceFade);
    vec4 worldPos = modelMatrix * vec4(position * prox, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const PHOTOSPHERE_FRAG = /* glsl */ `
  varying vec3 vLocalPos;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  uniform float uTime;
  uniform vec3 uCoreColor;
  uniform vec3 uEdgeColor;
  uniform float uCellScale;
  uniform float uSpeed;
  uniform float uLimbPower;
  uniform float uContrast;
  uniform float uSpotStrength;
  uniform float uFaculaeStrength;
  uniform float uLuminanceGain;

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);

    float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
    float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
    float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
    float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
    float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
    float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
    float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
    float n111 = hash31(i + vec3(1.0, 1.0, 1.0));

    float nx00 = mix(n000, n100, f.x);
    float nx10 = mix(n010, n110, f.x);
    float nx01 = mix(n001, n101, f.x);
    float nx11 = mix(n011, n111, f.x);
    float nxy0 = mix(nx00, nx10, f.y);
    float nxy1 = mix(nx01, nx11, f.y);
    return mix(nxy0, nxy1, f.z);
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise3(p);
      p = p * 2.12 + vec3(0.12, -0.08, 0.17);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    float ndotv = clamp(dot(normalize(vNormalWorld), normalize(vViewDir)), 0.0, 1.0);
    float limb = pow(ndotv, uLimbPower);

    vec3 drift = vec3(uTime * uSpeed, -uTime * uSpeed * 0.65, uTime * uSpeed * 0.45);
    vec3 samplePos = vLocalPos * uCellScale + drift;
    float cells = fbm(samplePos);
    float fine = fbm(samplePos * 2.45 - drift * 1.4);
    float micro = noise3(vLocalPos * (uCellScale * 5.6) + drift * 2.0);
    float plasma = clamp(cells * 0.62 + fine * 0.28 + micro * 0.14, 0.0, 1.0);

    // Active magnetic sunspot groups (dark umbra + penumbra + hot faculae rim)
    float beltMask = 1.0 - smoothstep(0.18, 0.54, abs(vLocalPos.y));
    float spotField = fbm(vLocalPos * (uCellScale * 0.72) + vec3(2.4, -1.7, 0.8));
    float penumbra = smoothstep(0.58, 0.72, spotField) * uSpotStrength * mix(1.0, beltMask, uFaculaeStrength);
    float umbra = smoothstep(0.67, 0.78, spotField) * uSpotStrength * mix(1.0, beltMask, uFaculaeStrength);
    float faculae =
      smoothstep(0.50, 0.60, spotField) *
      (1.0 - smoothstep(0.60, 0.69, spotField)) *
      uFaculaeStrength *
      beltMask;

    float mixT = clamp(
      smoothstep(0.16, 0.90, plasma * uContrast + limb * 0.54) - penumbra * 0.62 + faculae * 0.45,
      0.0,
      1.0
    );
    vec3 surface = mix(uEdgeColor, uCoreColor, mixT);

    float hotRidge = smoothstep(0.70, 0.95, plasma) * (1.0 - penumbra) * 0.28;
    float chromoRim = pow(1.0 - ndotv, 4.2) * uFaculaeStrength * 0.42;

    vec3 color =
      (surface * (0.44 + limb * 0.56) +
        uCoreColor * (hotRidge + faculae * 0.52) +
        vec3(1.0, 0.38, 0.12) * chromoRim) *
      uLuminanceGain;

    color *= (1.0 - penumbra * 0.44 - umbra * 0.42);
    gl_FragColor = vec4(color, 1.0);
  }
`;

export function createPhotosphereMaterial(
  coreHex: string,
  edgeHex: string,
  options: PhotosphereOptions = {},
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: PHOTOSPHERE_VERT,
    fragmentShader: PHOTOSPHERE_FRAG,
    uniforms: {
      uTime: { value: 0 },
      uCoreColor: { value: new THREE.Color(coreHex) },
      uEdgeColor: { value: new THREE.Color(edgeHex) },
      uCellScale: { value: options.cellScale ?? 5.2 },
      uSpeed: { value: options.speed ?? 0.06 },
      uLimbPower: { value: options.limbPower ?? 0.55 },
      uContrast: { value: options.contrast ?? 0.72 },
      uSpotStrength: { value: options.spotStrength ?? 0.0 },
      uFaculaeStrength: { value: options.faculaeStrength ?? 0.0 },
      uLuminanceGain: { value: options.luminanceGain ?? 1.22 },
      uDistanceFade: { value: options.distanceFade ? 1.0 : 0.0 },
    },
  });
}
