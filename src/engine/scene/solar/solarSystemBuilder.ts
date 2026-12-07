import * as THREE from 'three';
import { SOL_BODY, SOLAR_MOONS, SOLAR_PLANETS, type MoonKey, type PlanetKey, type SpacecraftKey } from '../../../data/celestialCatalog';
import { createAsteroidBelt } from './asteroidBeltBuilder';
import { createHalleyComet } from './cometHalleyBuilder';
import { createKuiperBelt } from './kuiperBeltBuilder';
import { createPlanetRuntime, type PlanetRuntime } from './planetBuilder';
import { createSolRuntime } from './solBuilder';
import { createSpacecraftFleet } from '../spacecraft/spacecraftFleetBuilder';

export interface SolarSystemLayer {
  group: THREE.Group;
  pickProxies: THREE.Mesh[];
  getBodyPosition: (id: 'sol' | PlanetKey, out: THREE.Vector3) => boolean;
  getBodyRadius: (id: 'sol' | PlanetKey) => number;
  getMoonPosition: (id: MoonKey, out: THREE.Vector3) => boolean;
  getMoonRadius: (id: MoonKey) => number;
  getCometPosition: (out: THREE.Vector3) => boolean;
  getCometRadius: () => number;
  getSpacecraftPosition: (id: SpacecraftKey, out: THREE.Vector3) => boolean;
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
  const spacecraftFleet = createSpacecraftFleet(proxyGeo, proxyMat, maxAnisotropy);
  group.add(sol.group, asteroidBelt.group, kuiperBelt.group, halley.group, halley.orbitLine, spacecraftFleet.group);

  const pickProxies: THREE.Mesh[] = [sol.proxy, halley.proxy, ...spacecraftFleet.pickProxies];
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

  const getBodyPosition = (id: 'sol' | PlanetKey, out: THREE.Vector3): boolean => {
    if (id === 'sol') { out.set(0, 0, 0); return true; }
    const found = planetMap.get(id);
    if (!found) return false;
    found.getWorldPosition(out);
    return true;
  };

  spacecraftFleet.update(0, 0, false, 1, (id, out) => getBodyPosition(id, out));

  return {
    group,
    pickProxies,
    getBodyPosition,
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
    getSpacecraftPosition: spacecraftFleet.getPosition,
    applyEphemerisAngles(angles) {
      for (const [key, runtime] of planetMap.entries()) {
        if (angles[key] !== undefined) runtime.setAngle(angles[key]);
      }
      spacecraftFleet.update(0, 0, false, timeScale, (id, out) => getBodyPosition(id, out));
    },
    setOrbitsVisible(visible) {
      for (const line of orbitLines) line.visible = visible;
      spacecraftFleet.setOrbitsVisible(visible);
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
      spacecraftFleet.update(dt, elapsed, running, timeScale, (id, out) => getBodyPosition(id, out));
    },
    dispose() {
      sol.dispose();
      asteroidBelt.dispose();
      kuiperBelt.dispose();
      halley.dispose();
      spacecraftFleet.dispose();
      for (const runtime of planetMap.values()) runtime.dispose();
      sharedSphereGeo.dispose();
      proxyGeo.dispose();
      proxyMat.dispose();
    },
  };
}
