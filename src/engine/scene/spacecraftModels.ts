import * as THREE from 'three';

export interface SculptedSpacecraft {
  group: THREE.Group;
  dispose: () => void;
}

function createCollector() {
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => { geos.push(g); return g; };
  const trackMat = <T extends THREE.Material>(m: T): T => { mats.push(m); return m; };
  const dispose = () => {
    for (const g of geos) g.dispose();
    for (const m of mats) m.dispose();
  };
  return { trackGeo, trackMat, dispose };
}

export function buildIssModel(): SculptedSpacecraft {
  const { trackGeo, trackMat, dispose } = createCollector();
  const group = new THREE.Group();

  const aluminum = trackMat(new THREE.MeshStandardMaterial({ color: 0xd5dce6, metalness: 0.78, roughness: 0.28 }));
  const titanium = trackMat(new THREE.MeshStandardMaterial({ color: 0x8e99a8, metalness: 0.82, roughness: 0.38 }));
  const solarGold = trackMat(new THREE.MeshStandardMaterial({ color: 0xc98a3b, metalness: 0.68, roughness: 0.22, emissive: 0x261504, emissiveIntensity: 0.35 }));
  const radiator = trackMat(new THREE.MeshStandardMaterial({ color: 0xeef3fa, metalness: 0.18, roughness: 0.62 }));

  // Integrated main truss backbone
  const truss = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.3, 0.08, 0.09)), titanium);
  group.add(truss);

  // Pressurized habitat & lab modules perpendicular to truss
  const habGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.92, 16));
  const hab = new THREE.Mesh(habGeo, aluminum);
  hab.rotation.x = Math.PI / 2;
  group.add(hab);

  const nodeGeo = trackGeo(new THREE.CylinderGeometry(0.085, 0.085, 0.56, 14));
  const crossLab = new THREE.Mesh(nodeGeo, aluminum);
  crossLab.rotation.z = Math.PI / 2;
  crossLab.position.set(0, 0, 0.18);
  group.add(crossLab);

  const cupola = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.08, 0.1, 10)), titanium);
  cupola.position.set(0, -0.14, 0.05);
  group.add(cupola);

  // 8 solar array wings (4 outboard pairs)
  const wingGeo = trackGeo(new THREE.BoxGeometry(0.18, 0.012, 0.96));
  const xOffsets = [-0.98, -0.74, 0.74, 0.98];
  for (const x of xOffsets) {
    for (const zSign of [-1, 1]) {
      const wing = new THREE.Mesh(wingGeo, solarGold);
      wing.position.set(x, 0, zSign * 0.54);
      wing.rotation.x = 0.22;
      group.add(wing);
    }
  }

  // Twin white thermal radiator panels
  const radGeo = trackGeo(new THREE.BoxGeometry(0.14, 0.42, 0.012));
  for (const x of [-0.36, 0.36]) {
    const panel = new THREE.Mesh(radGeo, radiator);
    panel.position.set(x, -0.24, -0.14);
    group.add(panel);
  }

  group.scale.setScalar(0.55);
  return { group, dispose };
}

export function buildJwstModel(): SculptedSpacecraft {
  const { trackGeo, trackMat, dispose } = createCollector();
  const group = new THREE.Group();

  const kapton = trackMat(new THREE.MeshStandardMaterial({ color: 0xd9c2d6, metalness: 0.88, roughness: 0.24, side: THREE.DoubleSide }));
  const goldMirror = trackMat(new THREE.MeshStandardMaterial({ color: 0xf0be59, metalness: 0.96, roughness: 0.14, emissive: 0x3b2605, emissiveIntensity: 0.28 }));
  const carbon = trackMat(new THREE.MeshStandardMaterial({ color: 0x262b34, metalness: 0.32, roughness: 0.72 }));

  // 5-layer diamond Kapton sunshield
  const kite = new THREE.Shape();
  kite.moveTo(0, 1.05);
  kite.lineTo(0.68, 0.08);
  kite.lineTo(0, -0.95);
  kite.lineTo(-0.68, 0.08);
  kite.closePath();
  const shieldGeo = trackGeo(new THREE.ExtrudeGeometry(kite, { depth: 0.008, bevelEnabled: false }));
  shieldGeo.rotateX(Math.PI / 2);

  for (let i = 0; i < 5; i += 1) {
    const layer = new THREE.Mesh(shieldGeo, kapton);
    layer.position.y = -0.18 + i * 0.042;
    layer.scale.setScalar(1 - i * 0.032);
    group.add(layer);
  }

  // Spacecraft bus below sunshield
  const bus = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.26, 0.16, 0.32)), carbon);
  bus.position.set(0, -0.32, -0.1);
  group.add(bus);

  // 18-segment hexagonal gold primary mirror (2 concentric rings around central baffle)
  const hexGeo = trackGeo(new THREE.CylinderGeometry(0.095, 0.095, 0.028, 6));
  hexGeo.rotateX(Math.PI / 2);
  const mirrorGroup = new THREE.Group();
  mirrorGroup.position.set(0, 0.44, -0.06);

  const ring1R = 0.185;
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    const seg = new THREE.Mesh(hexGeo, goldMirror);
    seg.position.set(Math.cos(a) * ring1R, Math.sin(a) * ring1R, 0);
    mirrorGroup.add(seg);
  }
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const r = i % 2 === 0 ? 0.365 : 0.32;
    const seg = new THREE.Mesh(hexGeo, goldMirror);
    seg.position.set(Math.cos(a) * r, Math.sin(a) * r, 0.015);
    mirrorGroup.add(seg);
  }
  const baffle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.065, 0.08, 0.14, 12)), carbon);
  baffle.rotation.x = Math.PI / 2;
  baffle.position.z = 0.06;
  mirrorGroup.add(baffle);
  group.add(mirrorGroup);

  // Secondary mirror + 3 carbon struts
  const secMirror = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.07, 0.08, 0.04, 16)), carbon);
  secMirror.rotation.x = Math.PI / 2;
  secMirror.position.set(0, 0.44, 0.62);
  group.add(secMirror);

  const strutGeo = trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 0.76, 6));
  const strutAnchors: Array<[number, number, number]> = [[0, 0.8, -0.04], [-0.3, 0.16, -0.04], [0.3, 0.16, -0.04]];
  const tip = new THREE.Vector3(0, 0.44, 0.62);
  for (const [ax, ay, az] of strutAnchors) {
    const start = new THREE.Vector3(ax, ay, az);
    const strut = new THREE.Mesh(strutGeo, carbon);
    strut.position.copy(start).lerp(tip, 0.5);
    strut.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tip.clone().sub(start).normalize());
    group.add(strut);
  }

  group.scale.setScalar(0.68);
  return { group, dispose };
}

export function buildVoyagerModel(): SculptedSpacecraft {
  const { trackGeo, trackMat, dispose } = createCollector();
  const group = new THREE.Group();

  const dishWhite = trackMat(new THREE.MeshStandardMaterial({ color: 0xe9eef4, metalness: 0.12, roughness: 0.54, side: THREE.DoubleSide }));
  const goldFoil = trackMat(new THREE.MeshStandardMaterial({ color: 0xdca84a, metalness: 0.86, roughness: 0.26 }));
  const rtgDark = trackMat(new THREE.MeshStandardMaterial({ color: 0x2c313b, metalness: 0.55, roughness: 0.68 }));
  const metalBoom = trackMat(new THREE.MeshStandardMaterial({ color: 0x9aa4b2, metalness: 0.75, roughness: 0.34 }));

  // Parabolic high-gain dish via LatheGeometry (facing +Z toward Earth/Sol)
  const dishPts: THREE.Vector2[] = [];
  for (let i = 0; i <= 10; i += 1) {
    const r = (i / 10) * 0.56;
    dishPts.push(new THREE.Vector2(r, r * r * 0.58));
  }
  const dishGeo = trackGeo(new THREE.LatheGeometry(dishPts, 28));
  dishGeo.rotateX(Math.PI / 2);
  group.add(new THREE.Mesh(dishGeo, dishWhite));

  // Sub-reflector & tripod feed horn in front of dish
  const subRef = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.05, 0.05, 14)), metalBoom);
  subRef.rotation.x = Math.PI / 2;
  subRef.position.z = 0.34;
  group.add(subRef);

  // Decagonal gold-foil instrument bus behind dish
  const bus = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.28, 0.18, 10)), goldFoil);
  bus.rotation.x = Math.PI / 2;
  bus.position.z = -0.14;
  group.add(bus);

  // RTG nuclear power boom (3 canisters)
  const rtgBoom = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.036, 0.042, 0.92, 10)), rtgDark);
  rtgBoom.rotation.z = Math.PI / 2.4;
  rtgBoom.position.set(-0.56, -0.24, -0.18);
  group.add(rtgBoom);

  // Science scan-platform arm
  const sciArm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 0.045, 0.045)), metalBoom);
  sciArm.position.set(0.46, 0.1, -0.14);
  group.add(sciArm);
  const cameraHead = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.12, 0.14)), rtgDark);
  cameraHead.position.set(0.82, 0.12, -0.14);
  group.add(cameraHead);

  // Long slender magnetometer boom
  const magBoom = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.012, 0.016, 1.85, 8)), metalBoom);
  magBoom.rotation.z = -Math.PI / 3.2;
  magBoom.position.set(0.68, -0.58, -0.18);
  group.add(magBoom);

  group.scale.setScalar(0.82);
  return { group, dispose };
}
