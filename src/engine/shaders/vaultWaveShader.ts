import * as THREE from 'three';

const WAVE_VERT = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  varying vec3 vLocalDir;

  void main() {
    vLocalDir = normalize(position);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - wp.xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const WAVE_FRAG = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  varying vec3 vLocalDir;

  uniform float uProgress;
  uniform float uTime;
  uniform vec3 uColor;

  void main() {
    float ndotv = abs(dot(normalize(vNormalWorld), normalize(vViewDir)));
    float rim = pow(clamp(1.0 - ndotv, 0.0, 1.0), 2.35);
    float harmonic = 0.78 + 0.22 * sin(vLocalDir.y * 14.0 - uTime * 7.0);
    float fade = smoothstep(0.0, 0.12, uProgress) * pow(1.0 - uProgress, 1.65);

    float alpha = rim * harmonic * fade * 0.92;
    if (alpha < 0.008) discard;

    vec3 col = mix(uColor, vec3(1.0, 0.93, 0.78), rim * 0.55);
    gl_FragColor = vec4(col * 1.25, clamp(alpha, 0.0, 0.92));
  }
`;

export function createVaultWaveMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: WAVE_VERT,
    fragmentShader: WAVE_FRAG,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uProgress: { value: 1 },
      uTime: { value: 0 },
      uColor: { value: new THREE.Color('#E2B979') },
    },
  });
}
