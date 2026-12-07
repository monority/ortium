import * as THREE from 'three';
import type { SpacecraftTexturePack } from '../../textures/spacecraftTextures';
import type { SculptedSpacecraft } from './spacecraftModels';

const _dummy = new THREE.Object3D();
const _up = new THREE.Vector3(0, 1, 0);
const _dir = new THREE.Vector3();

function createBeveledHexGeometry(radius: number, depth: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const x = Math.cos(a) * radius;
    const y = Math.sin(a) * radius;
    if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

export function buildJwstModel(textures: SpacecraftTexturePack): SculptedSpacecraft {
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => { geos.push(g); return g; };
  const trackMat = <T extends THREE.Material>(m: T): T => { mats.push(m); return m; };

  const group = new THREE.Group();

  const kaptonSunMat = trackMat(new THREE.MeshPhysicalMaterial({
    map: textures.kaptonMap, bumpMap: textures.kaptonBump, bumpScale: 0.015,
    color: 0xe7d2e8, metalness: 0.86, roughness: 0.24,
    iridescence: 0.42, iridescenceIOR: 1.4, side: THREE.DoubleSide,
  }));
  const goldMirrorMat = trackMat(new THREE.MeshPhysicalMaterial({
    color: 0xf4c45c, metalness: 0.96, roughness: 0.12,
    clearcoat: 0.38, clearcoatRoughness: 0.08,
    emissive: 0x382204, emissiveIntensity: 0.22,
  }));
  const carbonMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x20252e, metalness: 0.36, roughness: 0.68,
  }));
  const busFoilMat = trackMat(new THREE.MeshStandardMaterial({
    map: textures.mliMap, bumpMap: textures.mliBump, bumpScale: 0.018,
    metalness: 0.82, roughness: 0.3,
  }));
  const solarFinMat = trackMat(new THREE.MeshStandardMaterial({
    map: textures.solarMap, bumpMap: textures.solarBump, bumpScale: 0.01,
    metalness: 0.65, roughness: 0.28,
  }));

  // 5-layer diamond Kapton sunshield (1 InstancedMesh draw call)
  const kite = new THREE.Shape();
  kite.moveTo(0, 1.12);
  kite.lineTo(0.72, 0.12);
  kite.lineTo(0, -1.0);
  kite.lineTo(-0.72, 0.12);
  kite.closePath();
  const shieldGeo = trackGeo(new THREE.ExtrudeGeometry(kite, { depth: 0.007, bevelEnabled: false }));
  shieldGeo.rotateX(Math.PI / 2);

  const shieldLayers = new THREE.InstancedMesh(shieldGeo, kaptonSunMat, 5);
  for (let i = 0; i < 5; i += 1) {
    const s = 1 - i * 0.036;
    _dummy.position.set(0, -0.2 + i * 0.044, 0);
    _dummy.rotation.set(i * 0.012, 0, 0);
    _dummy.scale.set(s, 1, s);
    _dummy.updateMatrix();
    shieldLayers.setMatrixAt(i, _dummy.matrix);
  }
  shieldLayers.computeBoundingSphere();
  group.add(shieldLayers);

  // 4 corner sunshield tension spreader bars
  const spreaderGeo = trackGeo(new THREE.CylinderGeometry(0.01, 0.01, 0.25, 8));
  const corners: Array<[number, number]> = [[0, 1.06], [0.68, 0.12], [0, -0.94], [-0.68, 0.12]];
  const spreaders = new THREE.InstancedMesh(spreaderGeo, carbonMat, corners.length);
  corners.forEach(([cx, cz], i) => {
    _dummy.position.set(cx, -0.1, cz); _dummy.rotation.set(0, 0, 0); _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix(); spreaders.setMatrixAt(i, _dummy.matrix);
  });
  spreaders.computeBoundingSphere();
  group.add(spreaders);

  // Lower spacecraft bus + deployable solar wing + Ka-band comms dish under sunshield
  const bus = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.16, 0.36)), busFoilMat);
  bus.position.set(0, -0.34, -0.08);
  group.add(bus);

  const solarFin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.012, 0.56)), solarFinMat);
  solarFin.position.set(0, -0.36, -0.52);
  solarFin.rotation.x = 0.28;
  group.add(solarFin);

  const kaDish = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.085, 0.02, 0.04, 16)), carbonMat);
  kaDish.position.set(0.2, -0.38, 0.08);
  kaDish.rotation.x = Math.PI * 0.35;
  group.add(kaDish);

  // 18-segment beveled hexagonal gold primary mirror (1 InstancedMesh draw call)
  const hexGeo = trackGeo(createBeveledHexGeometry(0.094, 0.022));
  const mirrorGroup = new THREE.Group();
  mirrorGroup.position.set(0, 0.45, -0.05);

  const hexMesh = new THREE.InstancedMesh(hexGeo, goldMirrorMat, 18);
  const focalPoint = new THREE.Vector3(0, 0, 1.45);
  let idx = 0;

  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    const x = Math.cos(a) * 0.184;
    const y = Math.sin(a) * 0.184;
    _dummy.position.set(x, y, 0.008);
    _dummy.lookAt(focalPoint);
    _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix();
    hexMesh.setMatrixAt(idx++, _dummy.matrix);
  }
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const r = i % 2 === 0 ? 0.368 : 0.319;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    _dummy.position.set(x, y, 0.032);
    _dummy.lookAt(focalPoint);
    _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix();
    hexMesh.setMatrixAt(idx++, _dummy.matrix);
  }
  hexMesh.computeBoundingSphere();
  mirrorGroup.add(hexMesh);

  // Carbon backplane & ISIM instrument shroud behind mirror
  const backplane = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.39, 0.36, 0.055, 6)), carbonMat);
  backplane.rotation.x = Math.PI / 2;
  backplane.position.z = -0.045;
  const isim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.34, 0.24)), carbonMat);
  isim.position.set(0, -0.02, -0.18);
  const baffle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.058, 0.082, 0.15, 14)), carbonMat);
  baffle.rotation.x = Math.PI / 2;
  baffle.position.z = 0.075;
  mirrorGroup.add(backplane, isim, baffle);
  group.add(mirrorGroup);

  // Secondary mirror housing + 3 carbon-fiber tripod struts (1 InstancedMesh)
  const secHousing = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.068, 0.084, 0.045, 16)), carbonMat);
  secHousing.rotation.x = Math.PI / 2;
  secHousing.position.set(0, 0.45, 0.64);
  const secReflector = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.056, 0.056, 0.012, 16)), goldMirrorMat);
  secReflector.rotation.x = Math.PI / 2;
  secReflector.position.set(0, 0.45, 0.614);
  group.add(secHousing, secReflector);

  const anchors: Array<[number, number, number]> = [[0, 0.83, -0.03], [-0.31, 0.16, -0.03], [0.31, 0.16, -0.03]];
  const tip = new THREE.Vector3(0, 0.45, 0.64);
  const strutGeo = trackGeo(new THREE.CylinderGeometry(0.011, 0.011, 1, 8));
  const struts = new THREE.InstancedMesh(strutGeo, carbonMat, anchors.length);
  anchors.forEach(([ax, ay, az], i) => {
    const start = new THREE.Vector3(ax, ay, az);
    const len = start.distanceTo(tip);
    _dir.copy(tip).sub(start).normalize();
    _dummy.position.copy(start).lerp(tip, 0.5);
    _dummy.quaternion.setFromUnitVectors(_up, _dir);
    _dummy.scale.set(1, len, 1);
    _dummy.updateMatrix();
    struts.setMatrixAt(i, _dummy.matrix);
  });
  struts.computeBoundingSphere();
  group.add(struts);

  group.scale.setScalar(0.7);
  return {
    group,
    dispose() {
      for (const g of geos) g.dispose();
      for (const m of mats) m.dispose();
    },
  };
}
