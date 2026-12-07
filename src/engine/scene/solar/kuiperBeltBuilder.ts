import * as THREE from 'three';

export interface KuiperBeltRuntime {
  group: THREE.Group;
  update: (dtScaled: number, running: boolean) => void;
  dispose: () => void;
}

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createKuiperBelt(): KuiperBeltRuntime {
  const group = new THREE.Group();
  const rand = mulberry32(1930);

  const geo = new THREE.IcosahedronGeometry(0.46, 0);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i += 1) {
    v.fromBufferAttribute(pos, i);
    const s = 0.8 + rand() * 0.42;
    pos.setXYZ(i, v.x * s * 1.15, v.y * s * 0.82, v.z * s * 0.95);
  }
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.78,
    metalness: 0.06,
    envMapIntensity: 0.25,
  });

  const count = 860;
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  for (let i = 0; i < count; i += 1) {
    const angle = rand() * Math.PI * 2;
    const radius = 276 + Math.pow(rand(), 0.85) * 86;
    const spreadY = (rand() - 0.5) * 28 * (0.4 + (radius - 276) / 86);
    dummy.position.set(Math.cos(angle) * radius, spreadY, Math.sin(angle) * radius);
    dummy.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
    const scale = 0.55 + Math.pow(rand(), 2.2) * 1.9;
    dummy.scale.set(scale, scale * (0.7 + rand() * 0.4), scale);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);

    // Cold water-ice slate, frost blue, and muted tholin rose tints
    const hueRoll = rand();
    if (hueRoll < 0.55) color.setHSL(0.58 + rand() * 0.06, 0.22, 0.56 + rand() * 0.2);
    else if (hueRoll < 0.85) color.setHSL(0.08 + rand() * 0.04, 0.20, 0.52 + rand() * 0.16);
    else color.setHSL(0.03 + rand() * 0.03, 0.34, 0.48 + rand() * 0.14);
    mesh.setColorAt(i, color);
  }

  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere();
  mesh.frustumCulled = false;
  group.add(mesh);

  return {
    group,
    update(dtScaled, running) {
      if (running) group.rotation.y += dtScaled * 0.0055;
    },
    dispose() {
      geo.dispose();
      mat.dispose();
    },
  };
}
