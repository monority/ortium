import * as THREE from 'three';
import type { SpectralKey } from '../../../data/celestialCatalog';
import { createPhotosphereMaterial } from '../../shaders/photosphereShader';
import { createStellarCoronaMaterial } from '../../shaders/stellarCoronaShader';
import { createVaultWaveMaterial } from '../../shaders/vaultWaveShader';
import type { VaultStarDTO } from '../../types';

const VAULT_SURFACE_PALETTE: Record<SpectralKey, { core: string; edge: string }> = {
  O: { core: '#C8DCFF', edge: '#5A8BFF' },
  A: { core: '#EEF4FF', edge: '#9BB9FF' },
  G: { core: '#FFF0C9', edge: '#E6B260' },
  K: { core: '#FFD29B', edge: '#D97B34' },
  M: { core: '#FF9A68', edge: '#B5381F' },
};

export interface VaultFocusRig {
  group: THREE.Group;
  syncFocus: (star: VaultStarDTO | undefined) => void;
  triggerWave: (star: VaultStarDTO | undefined) => void;
  update: (dt: number, elapsed: number) => void;
  dispose: () => void;
}

export function createVaultFocusRig(isSoftwareGl: boolean): VaultFocusRig {
  const group = new THREE.Group();
  const sphereGeo = new THREE.SphereGeometry(1, isSoftwareGl ? 20 : 32, isSoftwareGl ? 16 : 24);
  const coronaGeo = new THREE.PlaneGeometry(2, 2);

  const photoMat = createPhotosphereMaterial('#FFF0C9', '#E6B260', {
    cellScale: 5.2, speed: 0.064, limbPower: 0.58, contrast: 0.68, spotStrength: 0.08, luminanceGain: 0.96,
  });
  const coronaMat = createStellarCoronaMaterial('#FFF0C9', '#E6B260', 4.8, 0.7);
  const focusAnchor = new THREE.Group();
  focusAnchor.visible = false;
  const heroMesh = new THREE.Mesh(sphereGeo, photoMat);
  heroMesh.scale.setScalar(1.38);
  const coronaMesh = new THREE.Mesh(coronaGeo, coronaMat);
  focusAnchor.add(heroMesh, coronaMesh);

  const waveMat = createVaultWaveMaterial();
  const waveMesh = new THREE.Mesh(sphereGeo, waveMat);
  waveMesh.visible = false;
  let waveProgress = 1;

  group.add(focusAnchor, waveMesh);

  return {
    group,
    syncFocus(star) {
      if (!star) {
        focusAnchor.visible = false;
        return;
      }
      const pal = VAULT_SURFACE_PALETTE[star.spectralClass] ?? VAULT_SURFACE_PALETTE.G;
      photoMat.uniforms.uCoreColor.value.set(pal.core);
      photoMat.uniforms.uEdgeColor.value.set(pal.edge);
      coronaMat.uniforms.uCoreColor.value.set(pal.core);
      coronaMat.uniforms.uEdgeColor.value.set(pal.edge);
      const radius = 1.15 + star.luminosity * 0.55;
      heroMesh.scale.setScalar(radius);
      coronaMat.uniforms.uScale.value = radius * 3.35;
      focusAnchor.position.set(star.x, star.y, star.z);
      focusAnchor.visible = true;
    },
    triggerWave(star) {
      if (!star) return;
      const pal = VAULT_SURFACE_PALETTE[star.spectralClass] ?? VAULT_SURFACE_PALETTE.G;
      waveMat.uniforms.uColor.value.set(pal.edge);
      waveMesh.position.set(star.x, star.y, star.z);
      waveMesh.scale.setScalar(1.6);
      waveMesh.visible = true;
      waveProgress = 0;
    },
    update(dt, elapsed) {
      if (focusAnchor.visible) {
        photoMat.uniforms.uTime.value = elapsed;
        coronaMat.uniforms.uTime.value = elapsed;
      }
      if (waveProgress < 1) {
        waveProgress = Math.min(1, waveProgress + dt * 0.72);
        const eased = 1 - Math.pow(1 - waveProgress, 3);
        waveMesh.scale.setScalar(1.6 + eased * 15.5);
        waveMat.uniforms.uProgress.value = waveProgress;
        waveMat.uniforms.uTime.value = elapsed;
        if (waveProgress >= 1) waveMesh.visible = false;
      }
    },
    dispose() {
      sphereGeo.dispose();
      coronaGeo.dispose();
      photoMat.dispose();
      coronaMat.dispose();
      waveMat.dispose();
    },
  };
}
