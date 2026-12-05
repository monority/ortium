import * as THREE from 'three';

const EMISSION_VERT = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  attribute float aKind;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vKind;
  varying float vClose;

  uniform float uPixelRatio;
  uniform float uFarGain;

  void main() {
    vColor = color;
    vKind = aKind;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    float dist = max(3.0, -mvPos.z);

    // Distance-adaptive optical elegance: restrained jewel from wide sky, razor-crisp unfolding volume up close
    vClose = smoothstep(135.0, 24.0, dist);
    vAlpha = aAlpha * mix(uFarGain, 1.0, vClose);

    // Pinpoint stars (aKind < 0.5) stay needle-sharp; gossamer gas particles (aKind >= 0.5) stay silky without big blobs
    float baseMult = aKind < 0.5 ? 64.0 : 128.0;
    float maxPx = aKind < 0.5 ? (3.2 * uPixelRatio) : (16.0 * uPixelRatio);
    float minPx = aKind < 0.5 ? (0.85 * uPixelRatio) : (1.25 * uPixelRatio);
    float pt = (aSize * uPixelRatio * baseMult) / pow(dist, 0.90);
    gl_PointSize = clamp(pt, minPx, maxPx);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const EMISSION_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vKind;
  varying float vClose;
  uniform float uFilter;

  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float r2 = dot(p, p);
    if (r2 > 1.0) discard;

    float shape = vKind < 0.5
      ? exp(-r2 * 26.0) + exp(-sqrt(r2) * 7.2) * 0.16
      : exp(-r2 * 4.6) * (1.0 - smoothstep(0.68, 1.0, sqrt(r2)));

    float energy = shape * vAlpha;
    if (energy < 0.004) discard;

    vec3 col = vColor;
    if (uFilter > 0.5 && uFilter < 1.5) {
      float lum = dot(col, vec3(0.28, 0.56, 0.16));
      col = mix(vec3(0.54, 0.18, 0.05), vec3(1.0, 0.78, 0.42), clamp(lum * 1.35, 0.0, 1.0));
    } else if (uFilter >= 1.5) {
      float rSig = col.r * 1.28;
      float bSig = max(col.b, col.g) * 1.24;
      col = vec3(rSig * 1.08, bSig * 0.36 + rSig * 0.14, bSig * 1.20);
    }

    // Push sharpest star cores slightly into linear HDR for silky 16-bit HalfFloat bloom
    if (vKind < 0.5) {
      col = mix(col, vec3(1.0), exp(-r2 * 36.0) * 0.72) * (1.0 + smoothstep(0.55, 0.98, vAlpha) * 0.55 * vClose);
    }

    gl_FragColor = vec4(col, clamp(energy, 0.0, 0.96));
  }
`;

const DUST_VERT = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;

  varying float vAlpha;
  uniform float uPixelRatio;

  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    float dist = max(3.5, -mvPos.z);
    float close = smoothstep(130.0, 26.0, dist);
    vAlpha = aAlpha * mix(0.45, 1.0, close);

    float pt = (aSize * uPixelRatio * 155.0) / pow(dist, 0.92);
    gl_PointSize = clamp(pt, 1.5 * uPixelRatio, 24.0 * uPixelRatio);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const DUST_FRAG = /* glsl */ `
  varying float vAlpha;
  uniform float uFilter;

  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float r2 = dot(p, p);
    if (r2 > 1.0) discard;

    float soft = exp(-r2 * 4.2) * (1.0 - smoothstep(0.62, 1.0, sqrt(r2)));
    float alpha = soft * vAlpha;
    if (alpha < 0.006) discard;

    // Optical: dark velvety charcoal-sepia absorption carving real 3D lanes; JWST IR: warm copper glow
    vec3 col = vec3(0.014, 0.010, 0.013);
    if (uFilter > 0.5 && uFilter < 1.5) {
      col = vec3(0.68, 0.28, 0.09);
      alpha *= 0.62;
    } else if (uFilter >= 1.5) {
      col = vec3(0.06, 0.015, 0.025);
      alpha *= 0.75;
    }

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.72));
  }
`;

export function createMicroParticleEmissionMaterial(
  pixelRatio: number,
  farGain = 0.52,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: EMISSION_VERT,
    fragmentShader: EMISSION_FRAG,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uPixelRatio: { value: pixelRatio },
      uFarGain: { value: farGain },
      uFilter: { value: 0.0 },
    },
  });
}

export function createMicroParticleDustMaterial(pixelRatio: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: DUST_VERT,
    fragmentShader: DUST_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    uniforms: {
      uPixelRatio: { value: pixelRatio },
      uFilter: { value: 0.0 },
    },
  });
}
