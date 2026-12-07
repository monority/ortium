import * as THREE from 'three';
import type { SpacecraftTexturePack } from '../../textures/spacecraftTextures';
import type { SculptedSpacecraft } from './spacecraftModels';

const _dummy = new THREE.Object3D();
const _up = new THREE.Vector3(0, 1, 0);
const _dir = new THREE.Vector3();

export function buildVoyagerModel(textures: SpacecraftTexturePack): SculptedSpacecraft {
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => { geos.push(g); return g; };
  const trackMat = <T extends THREE.Material>(m: T): T => { mats.push(m); return m; };

  const group = new THREE.Group();

  const dishMat = trackMat(new THREE.MeshStandardMaterial({
    map: textures.hullMap, bumpMap: textures.hullBump, bumpScale: 0.008,
    color: 0xf1f4f9, metalness: 0.14, roughness: 0.48, side: THREE.DoubleSide,
  }));
  const goldMliMat = trackMat(new THREE.MeshPhysicalMaterial({
    map: textures.mliMap, bumpMap: textures.mliBump, bumpScale: 0.022,
    metalness: 0.88, roughness: 0.26, clearcoat: 0.2,
  }));
  const rtgMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x262b34, metalness: 0.62, roughness: 0.56,
  }));
  const boomMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0xaab4c2, metalness: 0.78, roughness: 0.32,
  }));
  const goldenRecordMat = trackMat(new THREE.MeshPhysicalMaterial({
    map: textures.goldenRecordMap, metalness: 0.94, roughness: 0.18, clearcoat: 0.4,
  }));

  // 3.7 m parabolic high-gain dish via LatheGeometry with crisp structural lip
  const dishPts: THREE.Vector2[] = [];
  for (let i = 0; i <= 14; i += 1) {
    const r = (i / 14) * 0.58;
    dishPts.push(new THREE.Vector2(r, r * r * 0.56));
  }
  dishPts.push(new THREE.Vector2(0.585, 0.58 * 0.58 * 0.56 - 0.015));
  const dishGeo = trackGeo(new THREE.LatheGeometry(dishPts, 36));
  dishGeo.rotateX(Math.PI / 2);
  group.add(new THREE.Mesh(dishGeo, dishMat));

  // Sub-reflector & 3 feed-horn tripod struts (1 InstancedMesh)
  const subRef = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.082, 0.048, 0.06, 16)), boomMat);
  subRef.rotation.x = Math.PI / 2;
  subRef.position.z = 0.36;
  group.add(subRef);

  const feedTip = new THREE.Vector3(0, 0, 0.35);
  const strutGeo = trackGeo(new THREE.CylinderGeometry(0.009, 0.009, 1, 6));
  const feedStruts = new THREE.InstancedMesh(strutGeo, boomMat, 3);
  for (let i = 0; i < 3; i += 1) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 6;
    const r = 0.42;
    const start = new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, r * r * 0.56);
    const len = start.distanceTo(feedTip);
    _dir.copy(feedTip).sub(start).normalize();
    _dummy.position.copy(start).lerp(feedTip, 0.5);
    _dummy.quaternion.setFromUnitVectors(_up, _dir);
    _dummy.scale.set(1, len, 1);
    _dummy.updateMatrix();
    feedStruts.setMatrixAt(i, _dummy.matrix);
  }
  feedStruts.computeBoundingSphere();
  group.add(feedStruts);

  // Decagonal MLI-wrapped instrument bus behind the dish
  const bus = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.28, 0.19, 10)), goldMliMat);
  bus.rotation.x = Math.PI / 2;
  bus.position.z = -0.14;
  group.add(bus);

  // 10 dark instrument bay louvers around the decagonal bus (1 InstancedMesh)
  const bayGeo = trackGeo(new THREE.BoxGeometry(0.11, 0.12, 0.025));
  const bays = new THREE.InstancedMesh(bayGeo, rtgMat, 10);
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2;
    _dummy.position.set(Math.cos(a) * 0.275, Math.sin(a) * 0.275, -0.14);
    _dummy.rotation.set(0, 0, a - Math.PI / 2);
    _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix();
    bays.setMatrixAt(i, _dummy.matrix);
  }
  bays.computeBoundingSphere();
  group.add(bays);

  // Iconic Voyager Golden Record plaque mounted visibly on the bus flank
  const record = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.072, 0.072, 0.014, 24)), goldenRecordMat);
  record.position.set(0, 0.286, -0.14);
  group.add(record);

  // MHW-RTG nuclear power boom: 3 finned canisters in series (1 InstancedMesh)
  const rtgRod = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.014, 0.016, 1.05, 8)), boomMat);
  rtgRod.rotation.z = Math.PI / 2.4;
  rtgRod.position.set(-0.56, -0.24, -0.16);
  group.add(rtgRod);

  const canGeo = trackGeo(new THREE.CylinderGeometry(0.052, 0.052, 0.24, 8));
  const canisters = new THREE.InstancedMesh(canGeo, rtgMat, 3);
  for (let i = 0; i < 3; i += 1) {
    const t = 0.34 + i * 0.29;
    _dummy.position.set(-Math.sin(Math.PI / 2.4) * t - 0.12, -Math.cos(Math.PI / 2.4) * t - 0.06, -0.16);
    _dummy.rotation.set(0, 0, Math.PI / 2.4);
    _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix();
    canisters.setMatrixAt(i, _dummy.matrix);
  }
  canisters.computeBoundingSphere();
  group.add(canisters);

  // Science scan-platform boom + multi-instrument optical head
  const sciArm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.72, 0.036, 0.036)), boomMat);
  sciArm.position.set(0.48, 0.09, -0.14);
  const scanHead = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.15, 0.12, 0.14)), rtgMat);
  scanHead.position.set(0.86, 0.11, -0.14);
  const lens = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.032, 0.036, 0.06, 12)), boomMat);
  lens.rotation.x = Math.PI / 2;
  lens.position.set(0.86, 0.13, -0.05);
  group.add(sciArm, scanHead, lens);

  // 13 m magnetometer boom + twin 10 m PRA whip antennas
  const magBoom = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.011, 0.016, 1.95, 6)), boomMat);
  magBoom.rotation.z = -Math.PI / 3.15;
  magBoom.position.set(0.72, -0.62, -0.18);
  group.add(magBoom);

  const whipGeo = trackGeo(new THREE.CylinderGeometry(0.004, 0.006, 1.42, 6));
  const whips = new THREE.InstancedMesh(whipGeo, boomMat, 2);
  const whipAngles: Array<[number, number]> = [[0.45, 0.45], [-0.45, -0.35]];
  whipAngles.forEach(([rx, rz], i) => {
    _dummy.position.set(-0.34 - i * 0.08, 0.48 - i * 0.92, -0.38);
    _dummy.rotation.set(rx, 0, rz);
    _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix();
    whips.setMatrixAt(i, _dummy.matrix);
  });
  whips.computeBoundingSphere();
  group.add(whips);

  group.scale.setScalar(0.84);
  return {
    group,
    dispose() {
      for (const g of geos) g.dispose();
      for (const m of mats) m.dispose();
    },
  };
}
