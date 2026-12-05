import * as THREE from 'three';
import type { PlanetKey } from '../../data/celestialCatalog';

import earthUrl from '../../assets/images/earth.webp';
import jupiterUrl from '../../assets/images/jupiter.webp';
import marsUrl from '../../assets/images/mars.webp';
import mercuryUrl from '../../assets/images/mercury.webp';
import moonUrl from '../../assets/images/moon.webp';
import neptuneUrl from '../../assets/images/neptune.webp';
import saturnUrl from '../../assets/images/saturn.webp';
import uranusUrl from '../../assets/images/uranus.webp';
import venusUrl from '../../assets/images/venus.webp';

const PLANET_URLS: Partial<Record<PlanetKey | 'moon', string>> = {
  mercury: mercuryUrl,
  venus: venusUrl,
  earth: earthUrl,
  mars: marsUrl,
  jupiter: jupiterUrl,
  saturn: saturnUrl,
  uranus: uranusUrl,
  neptune: neptuneUrl,
  moon: moonUrl,
};

const sharedLoader = new THREE.TextureLoader();

export function hasPlanetPhotoTexture(key: PlanetKey | 'moon'): boolean {
  return Boolean(PLANET_URLS[key]);
}

export function loadPlanetPhotoTexture(
  key: PlanetKey | 'moon',
  maxAnisotropy: number,
  isSoftwareGl: boolean,
): Promise<THREE.Texture> {
  const url = PLANET_URLS[key];
  if (!url) return Promise.reject(new Error(`No photo map for ${key}`));
  const anisotropy = isSoftwareGl ? 1 : Math.min(8, maxAnisotropy);

  return new Promise((resolve, reject) => {
    sharedLoader.load(
      url,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.anisotropy = anisotropy;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.needsUpdate = true;
        resolve(tex);
      },
      undefined,
      (err) => reject(err),
    );
  });
}
