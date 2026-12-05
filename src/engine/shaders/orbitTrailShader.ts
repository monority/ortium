import * as THREE from 'three';

const ORBIT_VERT = /* glsl */ `
  attribute float aAngle;
  varying float vAngle;

  void main() {
    vAngle = aAngle;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const ORBIT_FRAG = /* glsl */ `
  varying float vAngle;
  uniform float uPlanetAngle;
  uniform vec3 uColor;
  uniform vec3 uAccent;

  void main() {
    // Angular distance trailing behind planet (0 at planet, 1 full orbit ahead)
    float diff = mod(uPlanetAngle - vAngle + 6.2831853, 6.2831853) / 6.2831853;
    float wake = pow(clamp(1.0 - diff, 0.0, 1.0), 2.35);
    float leadGlow = exp(-pow(min(diff, 1.0 - diff) * 24.0, 2.0));

    float alpha = 0.08 + wake * 0.34 + leadGlow * 0.28;
    vec3 col = mix(uColor, uAccent, clamp(wake * 0.45 + leadGlow * 0.85, 0.0, 1.0));
    gl_FragColor = vec4(col, alpha);
  }
`;

export function createOrbitTrailMaterial(accentHex: string): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: ORBIT_VERT,
    fragmentShader: ORBIT_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uPlanetAngle: { value: 0 },
      uColor: { value: new THREE.Color(0x4b5c78) },
      uAccent: { value: new THREE.Color(accentHex) },
    },
  });
}

export function createDirectionalOrbitLoop(
  radius: number,
  accentHex: string,
): { loop: THREE.LineLoop; material: THREE.ShaderMaterial } {
  const segments = 192;
  const pts = new Float32Array(segments * 3);
  const angles = new Float32Array(segments);

  for (let i = 0; i < segments; i += 1) {
    const a = (i / segments) * Math.PI * 2;
    pts[i * 3] = Math.cos(a) * radius;
    pts[i * 3 + 1] = 0;
    pts[i * 3 + 2] = Math.sin(a) * radius;
    angles[i] = a;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pts, 3));
  geo.setAttribute('aAngle', new THREE.BufferAttribute(angles, 1));
  const material = createOrbitTrailMaterial(accentHex);
  const loop = new THREE.LineLoop(geo, material);
  return { loop, material };
}
