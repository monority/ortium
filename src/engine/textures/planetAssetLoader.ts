import * as THREE from 'three';
import type { PlanetKey } from '../../data/celestialCatalog';

import earthUrl from '../../assets/images/earth_albedo_map_1796379330881.webp';
import jupiterUrl from '../../assets/images/jupiter_albedo_map_1796379332565.webp';
import marsUrl from '../../assets/images/mars_clean_map_1796379352487.webp';
import mercuryUrl from '../../assets/images/mercury_albedo_map_1796379354024.webp';
import moonUrl from '../../assets/images/moon_albedo_map_1796379355967.webp';
import neptuneUrl from '../../assets/images/neptune_albedo_map_1796379355298.webp';
import saturnUrl from '../../assets/images/saturn_albedo_map_1796379333744.webp';
import uranusUrl from '../../assets/images/uranus_albedo_map_1796379355031.webp';
import venusUrl from '../../assets/images/venus_albedo_map_1796379355733.webp';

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
