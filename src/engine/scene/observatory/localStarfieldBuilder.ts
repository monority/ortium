import * as THREE from 'three';

const LOCAL_STAR_VERT = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute float aBright;

  varying vec3 vColor;
  varying float vBright;

  uniform float uTime;
  uniform float uPixelRatio;

  void main() {
    vColor = color;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    float dist = max(12.0, -mvPos.z);

    float twinkle = 0.88 + 0.12 * sin(uTime * (0.85 + fract(aPhase) * 1.15) + aPhase * 6.2831);
    float distFade = smoothstep(580.0, 72.0, dist);
    vBright = aBright * twinkle * (0.34 + 0.66 * distFade);

    gl_PointSize = clamp((aSize * uPixelRatio * 185.0) / dist, 0.9 * uPixelRatio, 2.55 * uPixelRatio);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const LOCAL_STAR_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vBright;

  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float r2 = dot(p, p);
    if (r2 > 1.0) discard;

    float core = exp(-r2 * 28.0);
    float halo = exp(-sqrt(r2) * 6.8) * 0.16;
    float alpha = (core + halo) * vBright;
    if (alpha < 0.008) discard;

    vec3 col = mix(vColor, vec3(1.0), core * 0.72) * (0.95 + smoothstep(0.62, 1.0, vBright) * 0.55);
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.98));
  }
`;

const SPECTRAL_PALETTE: ReadonlyArray<readonly [number, number, number]> = [
  [0.64, 0.79, 1.00], // O/B blue-white
  [0.86, 0.91, 1.00], // A crisp white-blue
  [0.97, 0.96, 0.94], // F ivory white
  [1.00, 0.93, 0.81], // G warm solar white
  [1.00, 0.82, 0.62], // K amber gold
  [0.98, 0.68, 0.52], // M copper dwarf
];

// True J2000 Galactic plane basis vectors (matches nebulaShader.ts sky dome exactly)
const GAL_EAST = new THREE.Vector3(0.4450, 0.7469, -0.4940).normalize();
const GAL_UP = new THREE.Vector3(0.1981, 0.4560, 0.8677).normalize();
const GAL_CENTER = new THREE.Vector3(0.8734, -0.4839, 0.0550).normalize();

export interface LocalParallaxStars {
  points: THREE.Points;
  update: (elapsed: number, pixelRatio: number) => void;
  dispose: () => void;
}

export function buildLocalParallaxStars(
  pixelRatio: number,
  isSoftwareGl: boolean,
  countOverride?: number,
): LocalParallaxStars {
  const count = countOverride ?? (isSoftwareGl ? 720 : 2500);
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);
  const brights = new Float32Array(count);

  let seed = 0x3a91c7d5;
  const rand = (): number => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };

  const tmp = new THREE.Vector3();
  for (let i = 0; i < count; i += 1) {
    const u = rand() * 2 - 1;
    // 55% concentrated in a true 3D J2000 Galactic slab for unmistakable parallax depth; 45% isotropic halo
    const inPlane = rand() < 0.55;
    const galLat = inPlane ? u * 0.24 * Math.pow(rand(), 0.5) : u;
    const sinPhi = Math.sqrt(Math.max(0, 1 - galLat * galLat));
    const theta = rand() * Math.PI * 2;

    // 3 true depth strata (foreground 46..98, midground 98..210, deep 210..330)
    const stratum = rand();
    const radius =
      stratum < 0.16
        ? 46 + rand() * 52
        : stratum < 0.62
          ? 98 + rand() * 112
          : 210 + rand() * 120;

    const gx = sinPhi * Math.cos(theta);
    const gy = galLat;
    const gz = sinPhi * Math.sin(theta);

    tmp
      .set(0, 0, 0)
      .addScaledVector(GAL_EAST, gx * radius)
      .addScaledVector(GAL_UP, gy * radius)
      .addScaledVector(GAL_CENTER, -gz * radius);

    const i3 = i * 3;
    pos[i3] = tmp.x;
    pos[i3 + 1] = tmp.y;
    pos[i3 + 2] = tmp.z;

    const roll = rand();
    const specIdx =
      roll < 0.09 ? 0 : roll < 0.27 ? 1 : roll < 0.50 ? 2 : roll < 0.74 ? 3 : roll < 0.91 ? 4 : 5;
    const rgb = SPECTRAL_PALETTE[specIdx];
    col[i3] = rgb[0];
    col[i3 + 1] = rgb[1];
    col[i3 + 2] = rgb[2];

    const mag = Math.pow(rand(), 2.65);
    sizes[i] = 0.68 + mag * 2.05;
    brights[i] = 0.24 + mag * 0.68;
    phases[i] = rand() * 10.0;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  geo.setAttribute('aBright', new THREE.BufferAttribute(brights, 1));

  const mat = new THREE.ShaderMaterial({
    vertexShader: LOCAL_STAR_VERT,
    fragmentShader: LOCAL_STAR_FRAG,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
    },
  });

  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;

  return {
    points,
    update(elapsed, nextPixelRatio) {
      mat.uniforms.uTime.value = elapsed;
      mat.uniforms.uPixelRatio.value = nextPixelRatio;
    },
    dispose() {
      geo.dispose();
      mat.dispose();
    },
  };
}
