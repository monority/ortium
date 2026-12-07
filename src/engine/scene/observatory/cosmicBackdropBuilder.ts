import * as THREE from 'three';
import { createGalacticNebulaDome } from '../../shaders/nebulaShader';
import type { OrtiumMode, ObservatoryFilter } from '../../types';
import { createBackgroundStarfield } from './backgroundFieldBuilder';
import { createSpaceDustLayer } from './spaceDustBuilder';

interface AtmosphereProfile {
  galactic: number;
  zodiacal: number;
  vault: number;
  starIntensity: number;
}

const MODE_ATMOSPHERE: Record<OrtiumMode, AtmosphereProfile> = {
  observatory: { galactic: 1.0, zodiacal: 0.0, vault: 0.0, starIntensity: 1.0 },
  system: { galactic: 0.52, zodiacal: 0.18, vault: 0.0, starIntensity: 0.88 },
  vault: { galactic: 0.40, zodiacal: 0.0, vault: 0.22, starIntensity: 0.82 },
};

export interface CosmicBackdropLayer {
  readonly group: THREE.Group;
  setFilter: (filter: ObservatoryFilter) => void;
  update: (
    dt: number,
    elapsed: number,
    mode: OrtiumMode,
    pixelRatio: number,
    cameraPos: THREE.Vector3,
  ) => void;
  dispose: () => void;
}

export function createCosmicBackdropLayer(
  pixelRatio: number,
  isSoftwareGl: boolean,
): CosmicBackdropLayer {
  const group = new THREE.Group();
  const skyDome = createGalacticNebulaDome(isSoftwareGl);
  const starfield = createBackgroundStarfield(pixelRatio, isSoftwareGl ? 12000 : 40000);
  const starMat = starfield.material as THREE.ShaderMaterial;
  const spaceDust = createSpaceDustLayer(pixelRatio);

  group.add(skyDome.mesh, starfield, spaceDust.points);

  let curGalactic = MODE_ATMOSPHERE.observatory.galactic;
  let curZodiacal = MODE_ATMOSPHERE.observatory.zodiacal;
  let curVault = MODE_ATMOSPHERE.observatory.vault;
  let curStar = MODE_ATMOSPHERE.observatory.starIntensity;

  return {
    group,
    setFilter(filter) {
      const idx = filter === 'infrared' ? 1 : filter === 'h-alpha' ? 2 : 0;
      skyDome.setFilter(idx);
      starMat.uniforms.uFilter.value = idx;
    },
    update(dt, elapsed, mode, nextPixelRatio, cameraPos) {
      const target = MODE_ATMOSPHERE[mode];
      const dampSpeed = 2.6;

      curGalactic = THREE.MathUtils.damp(curGalactic, target.galactic, dampSpeed, dt);
      curZodiacal = THREE.MathUtils.damp(curZodiacal, target.zodiacal, dampSpeed, dt);
      curVault = THREE.MathUtils.damp(curVault, target.vault, dampSpeed, dt);
      curStar = THREE.MathUtils.damp(curStar, target.starIntensity, dampSpeed, dt);

      skyDome.setAtmosphere(curGalactic, curZodiacal, curVault);
      skyDome.update(elapsed);
      spaceDust.update(elapsed, mode, nextPixelRatio, cameraPos);

      starMat.uniforms.uTime.value = elapsed;
      starMat.uniforms.uPixelRatio.value = nextPixelRatio;
      starMat.uniforms.uIntensity.value = curStar;
    },
    dispose() {
      skyDome.dispose();
      spaceDust.dispose();
      starfield.geometry.dispose();
      starMat.dispose();
    },
  };
}
