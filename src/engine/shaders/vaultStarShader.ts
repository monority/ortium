import * as THREE from 'three';

const VAULT_VERT = /* glsl */ `
  attribute float aLuminosity;
  attribute float aSelected;
  attribute float aPulse;

  varying vec3 vColor;
  varying float vLum;
  varying float vSelected;
  varying float vPulse;
  varying float vCloseFade;

  uniform float uTime;
  uniform float uPixelRatio;

  void main() {
    vColor = color;
    vLum = aLuminosity;
    vSelected = aSelected;
    vPulse = aPulse;

    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    float dist = max(8.0, -mvPos.z);

    // Smoothly attenuate selected sprite up close so its 3D boiling photosphere & corona take over cleanly
    vCloseFade = mix(1.0, smoothstep(10.0, 34.0, dist), aSelected);

    float breathe = 1.0 + 0.05 * sin(uTime * 1.7 + position.x * 0.13);
    float baseSize = mix(10.0, 21.0, aLuminosity) * breathe;
    float extra = aSelected * 5.0 + aPulse * 11.0;

    gl_PointSize = clamp(((baseSize + extra) * uPixelRatio * 205.0) / dist, 3.5, 62.0 * uPixelRatio);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const VAULT_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vLum;
  varying float vSelected;
  varying float vPulse;
  varying float vCloseFade;

  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float r2 = dot(p, p);
    if (r2 > 1.0) discard;

    float r = sqrt(r2);
    // Razor-sharp Airy pinpoint core + subtle ring + tilted optical diffraction spikes
    float core = exp(-r2 * 48.0);
    float airyRing = exp(-pow((r - 0.17) * 18.0, 2.0)) * 0.16;
    float halo = exp(-r * 5.2) * (0.34 + vLum * 0.28);

    vec2 q = mat2(0.966, -0.259, 0.259, 0.966) * p;
    float spH = exp(-abs(q.y) * 52.0) * exp(-abs(q.x) * 3.0);
    float spV = exp(-abs(q.x) * 52.0) * exp(-abs(q.y) * 3.0);
    float spikes = (spH + spV) * (0.22 + 0.34 * vLum);

    // Selection hairline ring & subtle pulse rim in wide view
    float selectRing = smoothstep(0.045, 0.0, abs(r - 0.76)) * vSelected * 0.72 * vCloseFade;
    float waveRadius = mix(0.20, 0.94, 1.0 - vPulse);
    float waveRing = smoothstep(0.055, 0.0, abs(r - waveRadius)) * vPulse * 0.85 * vCloseFade;

    float starBody = (core * 1.15 + airyRing + halo + spikes) * (0.48 + vLum * 0.58) * vCloseFade;
    float alpha = clamp(starBody + selectRing + waveRing, 0.0, 1.0);
    if (alpha < 0.008) discard;

    vec3 warmTip = mix(vColor, vec3(1.0, 0.88, 0.70), clamp(r * 0.75, 0.0, 0.55));
    vec3 col = mix(warmTip, vec3(1.0), clamp(core * 0.88, 0.0, 1.0));
    col += vec3(0.92, 0.78, 0.54) * (selectRing + waveRing);

    gl_FragColor = vec4(col, alpha);
  }
`;

export function createVaultStarMaterial(pixelRatio: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: VAULT_VERT,
    fragmentShader: VAULT_FRAG,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
    },
  });
}
