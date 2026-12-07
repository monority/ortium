import * as THREE from 'three';
import type { SpacecraftTexturePack } from '../../textures/spacecraftTextures';
import type { SculptedSpacecraft } from './spacecraftModels';

const _dummy = new THREE.Object3D();
const _invQuat = new THREE.Quaternion();
const _localSol = new THREE.Vector3();

export function buildIssModel(textures: SpacecraftTexturePack): SculptedSpacecraft {
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => { geos.push(g); return g; };
  const trackMat = <T extends THREE.Material>(m: T): T => { mats.push(m); return m; };

  const group = new THREE.Group();

  const hullMat = trackMat(new THREE.MeshStandardMaterial({
    map: textures.hullMap, bumpMap: textures.hullBump, bumpScale: 0.014,
    metalness: 0.62, roughness: 0.34,
  }));
  const trussMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x9aa4b2, metalness: 0.84, roughness: 0.36,
  }));
  const darkCollarMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x2c323c, metalness: 0.55, roughness: 0.62,
  }));
  const solarMat = trackMat(new THREE.MeshPhysicalMaterial({
    map: textures.solarMap, bumpMap: textures.solarBump, bumpScale: 0.012,
    metalness: 0.65, roughness: 0.24, clearcoat: 0.45, clearcoatRoughness: 0.16,
    emissive: 0x241304, emissiveIntensity: 0.24,
  }));
  const radiatorMat = trackMat(new THREE.MeshStandardMaterial({
    map: textures.hullMap, color: 0xf4f7fb, metalness: 0.18, roughness: 0.6,
  }));
  const cupolaGlow = trackMat(new THREE.MeshStandardMaterial({
    color: 0x9cdbff, emissive: 0x4ca8e8, emissiveIntensity: 0.9, roughness: 0.15, metalness: 0.2,
  }));

  // Integrated main truss backbone (longeron rails + instanced open lattice bays)
  const railGeo = trackGeo(new THREE.BoxGeometry(2.44, 0.022, 0.022));
  const railOffsets: Array<[number, number]> = [[0.042, 0.042], [0.042, -0.042], [-0.042, 0.042], [-0.042, -0.042]];
  const rails = new THREE.InstancedMesh(railGeo, trussMat, railOffsets.length);
  railOffsets.forEach(([ry, rz], i) => {
    _dummy.position.set(0, ry, rz); _dummy.rotation.set(0, 0, 0); _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix(); rails.setMatrixAt(i, _dummy.matrix);
  });
  rails.computeBoundingSphere();
  group.add(rails);

  const bayGeo = trackGeo(new THREE.BoxGeometry(0.016, 0.095, 0.095));
  const bayCount = 15;
  const bays = new THREE.InstancedMesh(bayGeo, trussMat, bayCount);
  for (let i = 0; i < bayCount; i += 1) {
    const x = -1.12 + (i / (bayCount - 1)) * 2.24;
    _dummy.position.set(x, 0, 0); _dummy.rotation.set(0, 0, 0); _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix(); bays.setMatrixAt(i, _dummy.matrix);
  }
  bays.computeBoundingSphere();
  group.add(bays);

  // Twin SARJ (Solar Alpha Rotary Joint) collars
  const sarjGeo = trackGeo(new THREE.CylinderGeometry(0.072, 0.072, 0.055, 16));
  sarjGeo.rotateZ(Math.PI / 2);
  for (const sx of [-0.56, 0.56]) {
    const sarj = new THREE.Mesh(sarjGeo, darkCollarMat);
    sarj.position.x = sx;
    group.add(sarj);
  }

  // Pressurized axial habitat modules (Zvezda -> Unity -> Destiny -> Harmony)
  const spineSpecs: Array<[number, number, number]> = [
    [0.095, 0.34, -0.32], [0.115, 0.3, 0.0], [0.11, 0.32, 0.28], [0.088, 0.2, 0.52],
  ];
  for (const [r, len, z] of spineSpecs) {
    const mod = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(r, r, len, 18)), hullMat);
    mod.rotation.x = Math.PI / 2;
    mod.position.z = z;
    group.add(mod);
  }

  // Docking ring adapters between modules
  const collarGeo = trackGeo(new THREE.CylinderGeometry(0.075, 0.075, 0.045, 14));
  collarGeo.rotateX(Math.PI / 2);
  const collarZ = [-0.15, 0.14, 0.43];
  const collars = new THREE.InstancedMesh(collarGeo, darkCollarMat, collarZ.length);
  collarZ.forEach((z, i) => {
    _dummy.position.set(0, 0, z); _dummy.rotation.set(0, 0, 0); _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix(); collars.setMatrixAt(i, _dummy.matrix);
  });
  collars.computeBoundingSphere();
  group.add(collars);

  // Columbus (starboard) & Kibo (port) lateral science labs + JEM exposed pallet
  const crossLab = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.086, 0.086, 0.62, 16)), hullMat);
  crossLab.rotation.z = Math.PI / 2;
  crossLab.position.set(0, 0, 0.28);
  group.add(crossLab);

  const jemPallet = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.045, 0.14)), trussMat);
  jemPallet.position.set(-0.37, 0.01, 0.28);
  group.add(jemPallet);

  // Docked crew capsule at forward Harmony port
  const capsule = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.042, 0.072, 0.16, 14)), radiatorMat);
  capsule.rotation.x = Math.PI / 2;
  capsule.position.z = 0.68;
  group.add(capsule);

  // Nadir-facing Cupola observation dome with subtle lit windows
  const cupolaBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.078, 0.08, 10)), darkCollarMat);
  cupolaBase.position.set(0, -0.135, 0.04);
  const cupolaDome = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.042, 0.052, 0.025, 7)), cupolaGlow);
  cupolaDome.position.set(0, -0.18, 0.04);
  group.add(cupolaBase, cupolaDome);

  // 8 solar array wings on an alpha-rotary gimbal (1 InstancedMesh draw call)
  const solarGimbal = new THREE.Group();
  const wingGeo = trackGeo(new THREE.BoxGeometry(0.19, 0.012, 1.02));
  const wings = new THREE.InstancedMesh(wingGeo, solarMat, 8);
  const xOffsets = [-1.04, -0.78, 0.78, 1.04];
  let wingIdx = 0;
  for (const x of xOffsets) {
    for (const zSign of [-1, 1]) {
      _dummy.position.set(x, 0, zSign * 0.56);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      wings.setMatrixAt(wingIdx, _dummy.matrix);
      wingIdx += 1;
    }
  }
  wings.computeBoundingSphere();
  solarGimbal.add(wings);
  group.add(solarGimbal);

  // 6 white thermal radiator panels (1 InstancedMesh draw call)
  const radGeo = trackGeo(new THREE.BoxGeometry(0.095, 0.44, 0.01));
  const radPositions: Array<[number, number, number]> = [
    [-0.44, -0.25, -0.14], [-0.33, -0.25, -0.14], [-0.22, -0.25, -0.14],
    [0.22, -0.25, -0.14], [0.33, -0.25, -0.14], [0.44, -0.25, -0.14],
  ];
  const radiators = new THREE.InstancedMesh(radGeo, radiatorMat, radPositions.length);
  radPositions.forEach(([rx, ry, rz], i) => {
    _dummy.position.set(rx, ry, rz); _dummy.rotation.set(0.18, 0, 0); _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix(); radiators.setMatrixAt(i, _dummy.matrix);
  });
  radiators.computeBoundingSphere();
  group.add(radiators);

  // Static port (red) & starboard (green) aerospace navigation caps
  const navGeo = trackGeo(new THREE.SphereGeometry(0.018, 8, 8));
  const portCap = new THREE.Mesh(navGeo, trackMat(new THREE.MeshBasicMaterial({ color: 0xff5a52 })));
  portCap.position.set(-1.22, 0.055, 0);
  const stbdCap = new THREE.Mesh(navGeo, trackMat(new THREE.MeshBasicMaterial({ color: 0x52e59a })));
  stbdCap.position.set(1.22, 0.055, 0);
  group.add(portCap, stbdCap);

  group.scale.setScalar(0.56);

  return {
    group,
    update(_elapsed, solDirWorld) {
      group.getWorldQuaternion(_invQuat).invert();
      _localSol.copy(solDirWorld).applyQuaternion(_invQuat);
      // Track Sol smoothly around the X truss alpha-gimbal axis
      const targetPitch = Math.atan2(_localSol.z, _localSol.y);
      solarGimbal.rotation.x = targetPitch;
    },
    dispose() {
      for (const g of geos) g.dispose();
      for (const m of mats) m.dispose();
    },
  };
}
