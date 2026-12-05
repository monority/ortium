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
