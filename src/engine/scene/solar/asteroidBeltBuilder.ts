import * as THREE from 'three';

export interface AsteroidBeltRuntime {
  group: THREE.Group;
  update: (dt: number, running: boolean) => void;
  dispose: () => void;
}

interface AsteroidClassSpec {
  seed: number;
  ratio: number;
  colorHex: number;
  roughness: number;
  metalness: number;
  envIntensity: number;
  shadeMin: number;
  shadeSpan: number;
}

const ASTEROID_CLASSES: AsteroidClassSpec[] = [
  // S-type silicate rocky asteroids
  { seed: 1.7, ratio: 0.50, colorHex: 0x9b9286, roughness: 0.90, metalness: 0.08, envIntensity: 0.22, shadeMin: 0.62, shadeSpan: 0.36 },
  // C-type dark carbonaceous basalt asteroids
  { seed: 4.3, ratio: 0.34, colorHex: 0x5c5854, roughness: 0.96, metalness: 0.04, envIntensity: 0.14, shadeMin: 0.44, shadeSpan: 0.30 },
  // M-type metallic iron-nickel asteroids catching sharp solar specular glints
  { seed: 7.9, ratio: 0.16, colorHex: 0xb2b6be, roughness: 0.38, metalness: 0.74, envIntensity: 0.62, shadeMin: 0.70, shadeSpan: 0.30 },
];

function createSculptedAsteroidGeometry(seed: number, isSoftwareGl: boolean): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(0.42, isSoftwareGl ? 1 : 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();

  // Three deterministic crater axes per asteroid archetype
  const craters = [
    new THREE.Vector3(Math.sin(seed), Math.cos(seed * 1.3), Math.sin(seed * 2.1)).normalize(),
    new THREE.Vector3(Math.cos(seed * 2.7), -Math.sin(seed * 1.9), Math.cos(seed * 0.8)).normalize(),
    new THREE.Vector3(-Math.sin(seed * 3.2), Math.sin(seed * 0.9), -Math.cos(seed * 1.6)).normalize(),
  ];

  const stretchX = 1.08 + Math.sin(seed * 2.3) * 0.22;
  const stretchY = 0.78 + Math.cos(seed * 1.7) * 0.14;
  const stretchZ = 0.96 + Math.sin(seed * 3.1) * 0.18;

  for (let i = 0; i < pos.count; i += 1) {
    v.fromBufferAttribute(pos, i);
    const dir = v.clone().normalize();

    // Multi-frequency ridged rocky displacement
    const ridge1 = Math.abs(Math.sin(dir.x * 3.6 + seed) * Math.cos(dir.y * 4.1 - seed));
    const ridge2 = Math.sin(dir.z * 6.4 + dir.x * 4.8 + seed * 1.5) * 0.09;
    let radial = 0.88 + ridge1 * 0.28 + ridge2;

    // Carved impact crater bowls with subtle raised rims
    for (let c = 0; c < craters.length; c += 1) {
      const dist = dir.distanceTo(craters[c]);
      const rCrater = 0.42 + c * 0.08;
      if (dist < rCrater) {
        const t = dist / rCrater;
        const bowl = (1 - t * t) * 0.22;
        const rim = Math.exp(-Math.pow((t - 0.88) * 7, 2)) * 0.05;
        radial = radial - bowl + rim;
      }
    }

    pos.setXYZ(
      i,
      v.x * radial * stretchX,
      v.y * radial * stretchY,
      v.z * radial * stretchZ,
    );
  }

  geo.computeVertexNormals();
  return geo;
}

export function createAsteroidBelt(isSoftwareGl: boolean): AsteroidBeltRuntime {
  const totalCount = isSoftwareGl ? 180 : 480;
  const group = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  let rng = 4242;
  const rand = () => {
    rng = (rng * 16807) % 2147483647;
    return (rng - 1) / 2147483646;
  };

  for (const cls of ASTEROID_CLASSES) {
    const count = Math.max(12, Math.round(totalCount * cls.ratio));
    const geo = createSculptedAsteroidGeometry(cls.seed, isSoftwareGl);
    const mat = new THREE.MeshStandardMaterial({
      color: cls.colorHex,
      roughness: cls.roughness,
      metalness: cls.metalness,
      envMapIntensity: cls.envIntensity,
    });
    geos.push(geo);
    mats.push(mat);

    const mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.frustumCulled = false;

    for (let i = 0; i < count; i += 1) {
      const angle = rand() * Math.PI * 2;
      // Gaussian-like radial concentration around main belt core (r ~ 104)
      const radius = 96.5 + (rand() + rand()) * 7.8;
      const y = (rand() - 0.5) * 4.6;

      dummy.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
      dummy.rotation.set(rand() * Math.PI * 2, rand() * Math.PI * 2, rand() * Math.PI * 2);

      // Power-law size distribution (many small rocks + occasional Ceres/Vesta-scale boulders)
      const sizeRoll = Math.pow(rand(), 2.2);
      const baseScale = 0.42 + sizeRoll * 1.85;
      dummy.scale.set(
        baseScale * (0.85 + rand() * 0.35),
        baseScale * (0.75 + rand() * 0.35),
        baseScale * (0.85 + rand() * 0.35),
      );
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      const shade = cls.shadeMin + rand() * cls.shadeSpan;
      color.setRGB(shade, shade * 0.97, shade * 0.93);
      mesh.setColorAt(i, color);
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    group.add(mesh);
  }

  return {
    group,
    update(dt, running) {
      if (running) group.rotation.y += dt * 0.018;
    },
    dispose() {
      for (const g of geos) g.dispose();
      for (const m of mats) m.dispose();
    },
  };
}
