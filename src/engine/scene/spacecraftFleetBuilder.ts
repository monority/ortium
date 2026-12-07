import * as THREE from 'three';
import { SPACECRAFT_CATALOG, type PlanetKey, type SpacecraftKey } from '../../data/celestialCatalog';
import { createSpacecraftTexturePack } from '../textures/spacecraftTextures';
import type { PickedBody } from '../types';
import { buildIssModel, buildJwstModel, buildVoyagerModel, type SculptedSpacecraft } from './spacecraftModels';

const _earthPos = new THREE.Vector3();
const _radialOut = new THREE.Vector3();
const _solDir = new THREE.Vector3();
const _solOrigin = new THREE.Vector3(0, 0, 0);

export interface SpacecraftFleetRuntime {
  group: THREE.Group;
  pickProxies: THREE.Mesh[];
  getPosition: (id: SpacecraftKey, out: THREE.Vector3) => boolean;
  setOrbitsVisible: (visible: boolean) => void;
  update: (
    dt: number,
    elapsed: number,
    running: boolean,
    timeScale: number,
    getPlanetPosition: (id: PlanetKey, out: THREE.Vector3) => boolean,
  ) => void;
  dispose: () => void;
}

function createOrbitRing(radius: number, colorHex: number): THREE.LineLoop {
  const segs = 72;
  const pts = new Float32Array(segs * 3);
  for (let i = 0; i < segs; i += 1) {
    const a = (i / segs) * Math.PI * 2;
    pts[i * 3] = Math.cos(a) * radius;
    pts[i * 3 + 2] = Math.sin(a) * radius;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pts, 3));
  const mat = new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity: 0.32 });
  return new THREE.LineLoop(geo, mat);
}

function createEscapeTrail(): THREE.Line {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 48; i += 1) {
    const t = i / 48;
    const r = 125 + t * 240;
    const a = 0.85 - t * 0.42;
    const y = Math.pow(t, 1.3) * 112;
    pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
  }
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  const mat = new THREE.LineBasicMaterial({ color: 0xe2b979, transparent: true, opacity: 0.28 });
  return new THREE.Line(geo, mat);
}

export function createSpacecraftFleet(
  proxyGeo: THREE.SphereGeometry,
  proxyMat: THREE.MeshBasicMaterial,
  maxAnisotropy: number,
): SpacecraftFleetRuntime {
  const group = new THREE.Group();
  const texturePack = createSpacecraftTexturePack(maxAnisotropy);
  const models: Record<SpacecraftKey, SculptedSpacecraft> = {
    iss: buildIssModel(texturePack),
    jwst: buildJwstModel(texturePack),
    'voyager-1': buildVoyagerModel(texturePack),
  };

  const pivots: Record<SpacecraftKey, THREE.Group> = {
    iss: new THREE.Group(),
    jwst: new THREE.Group(),
    'voyager-1': new THREE.Group(),
  };
  const pickProxies: THREE.Mesh[] = [];

  // ISS orbital ring anchored around Earth
  const issOrbitAnchor = new THREE.Group();
  const issOrbitRing = createOrbitRing(5.8, 0x8cc8ff);
  issOrbitRing.rotation.z = THREE.MathUtils.degToRad(51.6);
  issOrbitAnchor.add(issOrbitRing);
  group.add(issOrbitAnchor);

  // Voyager 1 hyperbolic escape arc
  const voyagerTrail = createEscapeTrail();
  group.add(voyagerTrail);

  for (const spec of SPACECRAFT_CATALOG) {
    const pivot = pivots[spec.id];
    pivot.add(models[spec.id].group);

    const proxy = new THREE.Mesh(proxyGeo, proxyMat);
    proxy.scale.setScalar(spec.id === 'voyager-1' ? 5.5 : 2.6);
    proxy.layers.set(1);
    proxy.userData = {
      picked: { kind: 'spacecraft', id: spec.id } satisfies PickedBody,
      label: `${spec.name} · ${spec.classification}`,
    };
    pivot.add(proxy);
    pickProxies.push(proxy);
    group.add(pivot);
  }

  let issAngle = 0.9;
  const voyagerBasePos = new THREE.Vector3(Math.cos(0.45) * 342, 98, Math.sin(0.45) * 342);
  pivots['voyager-1'].position.copy(voyagerBasePos);
  pivots['voyager-1'].lookAt(_solOrigin);

  const syncPositions = (
    dt: number,
    elapsed: number,
    running: boolean,
    timeScale: number,
    getPlanetPosition: (id: PlanetKey, out: THREE.Vector3) => boolean,
  ) => {
    if (getPlanetPosition('earth', _earthPos)) {
      issOrbitAnchor.position.copy(_earthPos);
      if (running) issAngle += dt * Math.min(3.5, Math.max(0.4, timeScale)) * 1.15;

      const inc = THREE.MathUtils.degToRad(51.6);
      const r = 5.8;
      const lx = Math.cos(issAngle) * r;
      const lz = Math.sin(issAngle) * r;
      pivots.iss.position.set(
        _earthPos.x + lx * Math.cos(inc),
        _earthPos.y + lx * Math.sin(inc),
        _earthPos.z + lz,
      );
      pivots.iss.lookAt(_earthPos);
      pivots.iss.updateWorldMatrix(true, false);
      _solDir.copy(pivots.iss.position).negate().normalize();
      models.iss.update?.(elapsed, _solDir);

      // JWST sits outward along the Sun-Earth L2 vector with gentle halo oscillation
      _radialOut.copy(_earthPos).normalize();
      const haloY = Math.sin(elapsed * 0.45) * 0.95;
      const haloSide = Math.cos(elapsed * 0.45) * 0.85;
      pivots.jwst.position.set(
        _earthPos.x + _radialOut.x * 11.4 - _radialOut.z * haloSide,
        _earthPos.y + haloY,
        _earthPos.z + _radialOut.z * 11.4 + _radialOut.x * haloSide,
      );
      pivots.jwst.lookAt(_solOrigin);
    }

    // Voyager 1 drifts calmly outward with subtle attitude stability
    pivots['voyager-1'].position.set(
      voyagerBasePos.x + Math.sin(elapsed * 0.08) * 0.4,
      voyagerBasePos.y + Math.cos(elapsed * 0.08) * 0.4,
      voyagerBasePos.z,
    );
    pivots['voyager-1'].lookAt(_solOrigin);
  };

  return {
    group,
    pickProxies,
    getPosition(id, out) {
      pivots[id].getWorldPosition(out);
      return true;
    },
    setOrbitsVisible(visible) {
      issOrbitRing.visible = visible;
      voyagerTrail.visible = visible;
    },
    update: syncPositions,
    dispose() {
      for (const m of Object.values(models)) m.dispose();
      texturePack.dispose();
      issOrbitRing.geometry.dispose();
      (issOrbitRing.material as THREE.Material).dispose();
      voyagerTrail.geometry.dispose();
      (voyagerTrail.material as THREE.Material).dispose();
    },
  };
}
