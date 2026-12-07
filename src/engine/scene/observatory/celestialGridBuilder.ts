import * as THREE from 'three';

const GRID_VERT = /* glsl */ `
  varying float vDepthFade;

  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    float viewDist = -mvPos.z;
    // Crisp front hemisphere reticle; smoothly fades far back hemisphere to eliminate wire clutter
    vDepthFade = mix(0.22, 1.0, smoothstep(540.0, 170.0, viewDist));
    gl_Position = projectionMatrix * mvPos;
  }
`;

const GRID_FRAG = /* glsl */ `
  varying float vDepthFade;
  uniform vec3 uColor;
  uniform float uOpacity;

  void main() {
    float a = uOpacity * vDepthFade;
    if (a < 0.005) discard;
    gl_FragColor = vec4(uColor, a);
  }
`;

function createGridLineMaterial(hex: number, opacity: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: GRID_VERT,
    fragmentShader: GRID_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color(hex) },
      uOpacity: { value: opacity },
    },
  });
}

export interface CelestialGridLayer {
  group: THREE.Group;
  setVisible: (visible: boolean) => void;
  dispose: () => void;
}

function pushCircleSegments(
  out: number[],
  radius: number,
  latDeg: number,
  segments: number,
): void {
  const lat = THREE.MathUtils.degToRad(latDeg);
  const y = Math.sin(lat) * radius;
  const r = Math.cos(lat) * radius;
  for (let i = 0; i < segments; i += 1) {
    const a0 = (i / segments) * Math.PI * 2;
    const a1 = ((i + 1) / segments) * Math.PI * 2;
    out.push(
      Math.cos(a0) * r, y, Math.sin(a0) * r,
      Math.cos(a1) * r, y, Math.sin(a1) * r,
    );
  }
}

function pushMeridianSegments(
  out: number[],
  radius: number,
  raHours: number,
  minLatDeg: number,
  maxLatDeg: number,
  steps: number,
): void {
  const ra = (raHours / 24) * Math.PI * 2;
  const sinRa = Math.sin(ra);
  const cosRa = Math.cos(ra);
  for (let i = 0; i < steps; i += 1) {
    const l0 = THREE.MathUtils.degToRad(minLatDeg + ((maxLatDeg - minLatDeg) * i) / steps);
    const l1 = THREE.MathUtils.degToRad(minLatDeg + ((maxLatDeg - minLatDeg) * (i + 1)) / steps);
    out.push(
      -Math.cos(l0) * sinRa * radius, Math.sin(l0) * radius, -Math.cos(l0) * cosRa * radius,
      -Math.cos(l1) * sinRa * radius, Math.sin(l1) * radius, -Math.cos(l1) * cosRa * radius,
    );
  }
}

export function buildCelestialGridLayer(radius = 255): CelestialGridLayer {
  const group = new THREE.Group();
  group.visible = false;

  const gridPts: number[] = [];
  const accentPts: number[] = [];

  // 12 Right Ascension hour meridians (every 2h); Vernal Equinox (0h) & Solstice (6h/12h/18h) accented
  for (let h = 0; h < 24; h += 2) {
    const target = h === 0 || h === 12 ? accentPts : gridPts;
    pushMeridianSegments(target, radius, h, -78, 78, 36);
  }

  // Declination parallels (-60, -30, +30, +60) + highlighted Celestial Equator (0 deg)
  for (const dec of [-60, -30, 30, 60]) {
    pushCircleSegments(gridPts, radius, dec, 96);
  }
  pushCircleSegments(accentPts, radius, 0, 128);

  // Polar reticle rings near celestial poles
  pushCircleSegments(accentPts, radius, 78, 48);
  pushCircleSegments(accentPts, radius, -78, 48);

  const gridGeo = new THREE.BufferGeometry();
  gridGeo.setAttribute('position', new THREE.Float32BufferAttribute(gridPts, 3));
  const gridMat = createGridLineMaterial(0x6c8db8, 0.16);

  const accentGeo = new THREE.BufferGeometry();
  accentGeo.setAttribute('position', new THREE.Float32BufferAttribute(accentPts, 3));
  const accentMat = createGridLineMaterial(0xd8b474, 0.30);

  const gridLines = new THREE.LineSegments(gridGeo, gridMat);
  const accentLines = new THREE.LineSegments(accentGeo, accentMat);
  gridLines.renderOrder = -4;
  accentLines.renderOrder = -3;
  group.add(gridLines, accentLines);

  return {
    group,
    setVisible(visible) {
      group.visible = visible;
    },
    dispose() {
      gridGeo.dispose();
      gridMat.dispose();
      accentGeo.dispose();
      accentMat.dispose();
    },
  };
}
