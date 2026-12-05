import * as THREE from 'three';

const GLOBULAR_VERT = /* glsl */ `
  attribute float aSize;
  attribute float aBright;
  varying vec3 vColor;
  varying float vBright;
  uniform float uPixelRatio;

  void main() {
    vColor = color;
    vBright = aBright;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    float dist = max(6.0, -mvPos.z);
    gl_PointSize = clamp((aSize * uPixelRatio * 185.0) / dist, 1.4, 15.0);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const GLOBULAR_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vBright;

  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float r = length(p);
    if (r > 1.0) discard;
    float core = exp(-r * r * 16.0);
    float halo = exp(-r * 4.5) * 0.34;
    float a = (core + halo) * vBright;
    gl_FragColor = vec4(mix(vColor, vec3(1.0), core * 0.45), clamp(a, 0.0, 1.0));
  }
`;

export function createGlobularStarMaterial(pixelRatio: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: GLOBULAR_VERT,
    fragmentShader: GLOBULAR_FRAG,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uPixelRatio: { value: pixelRatio },
    },
  });
}

const SLIM_JET_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SLIM_JET_FRAG = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime;

  void main() {
    // Needle-sharp relativistic beam along center of quad (vUv.x = 0.5)
    float radial = abs(vUv.x - 0.5) * 2.0;
    float core = exp(-radial * radial * 24.0);
    float taper = smoothstep(0.0, 0.06, vUv.y) * pow(1.0 - vUv.y, 1.85);
    float shock = 0.72 + 0.28 * sin(vUv.y * 34.0 - uTime * 11.0);
    float alpha = core * taper * shock * 0.72;
    if (alpha < 0.01) discard;

    vec3 col = mix(vec3(0.92, 0.98, 1.0), vec3(0.38, 0.76, 1.0), vUv.y);
    gl_FragColor = vec4(col * 1.4, alpha);
  }
`;

export function createSlimPulsarBeamMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: SLIM_JET_VERT,
    fragmentShader: SLIM_JET_FRAG,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
    },
  });
}
