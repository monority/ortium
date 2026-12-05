import * as THREE from 'three';
import { SOL_BODY, SOLAR_MOONS, SOLAR_PLANETS, type MoonKey, type PlanetKey } from '../../data/celestialCatalog';
import { createAsteroidBelt } from './asteroidBeltBuilder';
import { createHalleyComet } from './cometHalleyBuilder';
import { createKuiperBelt } from './kuiperBeltBuilder';
import { createPlanetRuntime, type PlanetRuntime } from './planetBuilder';
import { createSolRuntime } from './solBuilder';

export interface SolarSystemLayer {
  group: THREE.Group;
  pickProxies: THREE.Mesh[];
  getBodyPosition: (id: 'sol' | PlanetKey, out: THREE.Vector3) => boolean;
  getBodyRadius: (id: 'sol' | PlanetKey) => number;
  getMoonPosition: (id: MoonKey, out: THREE.Vector3) => boolean;
  getMoonRadius: (id: MoonKey) => number;
  getCometPosition: (out: THREE.Vector3) => boolean;
  getCometRadius: () => number;
  applyEphemerisAngles: (angles: Record<PlanetKey, number>) => void;
  setOrbitsVisible: (visible: boolean) => void;
  setOrbitalMotion: (running: boolean) => void;
  setTimeScale: (scale: number) => void;
  update: (dt: number, elapsed: number) => void;
  dispose: () => void;
}

export function buildSolarSystemLayer(
  maxAnisotropy: number,
  isSoftwareGl: boolean,
): SolarSystemLayer {
  const group = new THREE.Group();
  const sharedSphereGeo = new THREE.SphereGeometry(1, isSoftwareGl ? 32 : 64, isSoftwareGl ? 24 : 48);
  const proxyGeo = new THREE.SphereGeometry(1, 12, 10);
  const proxyMat = new THREE.MeshBasicMaterial({ visible: false });

  const sol = createSolRuntime(sharedSphereGeo, proxyGeo, proxyMat, isSoftwareGl);
  const asteroidBelt = createAsteroidBelt(isSoftwareGl);
  const kuiperBelt = createKuiperBelt();
  const halley = createHalleyComet(proxyGeo, proxyMat);
  group.add(sol.group, asteroidBelt.group, kuiperBelt.group, halley.group, halley.orbitLine);

  const pickProxies: THREE.Mesh[] = [sol.proxy, halley.proxy];
  const orbitLines: THREE.LineLoop[] = [halley.orbitLine];
  const planetMap = new Map<PlanetKey, PlanetRuntime>();
  const moonParentMap = new Map<MoonKey, PlanetKey>();
  for (const m of SOLAR_MOONS) moonParentMap.set(m.id, m.parent);

  for (const spec of SOLAR_PLANETS) {
    const runtime = createPlanetRuntime({
      spec, sharedSphereGeo, proxyGeo, proxyMat, maxAnisotropy, isSoftwareGl,
    });
    group.add(runtime.orbitPlane);
    orbitLines.push(runtime.orbitLine);
    pickProxies.push(runtime.proxy, ...runtime.moonProxies);
    planetMap.set(spec.id, runtime);
  }

  let running = true;
  let timeScale = 1;

  return {
    group,
    pickProxies,
    getBodyPosition(id, out) {
      if (id === 'sol') { out.set(0, 0, 0); return true; }
      const found = planetMap.get(id);
      if (!found) return false;
      found.getWorldPosition(out);
      return true;
    },
    getBodyRadius(id) {
      if (id === 'sol') return SOL_BODY.radius;
      return planetMap.get(id)?.spec.radius ?? 4;
    },
    getMoonPosition(id, out) {
      const parentKey = moonParentMap.get(id);
      if (!parentKey) return false;
      return planetMap.get(parentKey)?.getMoonPosition(id, out) ?? false;
    },
    getMoonRadius(id) {
      const parentKey = moonParentMap.get(id);
      if (!parentKey) return 0.9;
      return planetMap.get(parentKey)?.getMoonRadius(id) ?? 0.9;
    },
    getCometPosition(out) { halley.getPosition(out); return true; },
    getCometRadius: () => halley.getRadius(),
    applyEphemerisAngles(angles) {
      for (const [key, runtime] of planetMap.entries()) {
        if (angles[key] !== undefined) runtime.setAngle(angles[key]);
      }
    },
    setOrbitsVisible(visible) {
      for (const line of orbitLines) line.visible = visible;
    },
    setOrbitalMotion(isRunning) { running = isRunning; },
    setTimeScale(scale) { timeScale = scale; },
    update(dt, elapsed) {
      sol.update(elapsed);
      asteroidBelt.update(dt * timeScale, running);
      kuiperBelt.update(dt * timeScale, running);
      halley.update(dt, elapsed, running, timeScale);
      for (const runtime of planetMap.values()) {
        runtime.update(dt, elapsed, running, timeScale);
      }
    },
    dispose() {
      sol.dispose();
      asteroidBelt.dispose();
      kuiperBelt.dispose();
      halley.dispose();
      for (const runtime of planetMap.values()) runtime.dispose();
      sharedSphereGeo.dispose();
      proxyGeo.dispose();
      proxyMat.dispose();
    },
  };
}
