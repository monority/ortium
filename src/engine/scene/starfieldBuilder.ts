import * as THREE from 'three';
import {
  computeStarOptics,
  OBSERVATORY_STARS,
  SPECTRAL_CLASSES,
  type ObservatoryStar,
  type PhotospherePreset,
  type SpectralKey,
} from '../../data/celestialCatalog';
import { createOpticalStarHaloMaterial } from '../shaders/opticalStarHaloShader';
import { createPhotosphereMaterial, type PhotosphereOptions } from '../shaders/photosphereShader';
import { createStellarCoronaMaterial } from '../shaders/stellarCoronaShader';
import type { ObservatoryFilter, PickedBody } from '../types';
import { buildCelestialGridLayer } from './celestialGridBuilder';
import { buildConstellationLayer } from './constellationLayerBuilder';
import { buildDeepSkyLayer } from './deepSkyBuilder';
import { buildLocalParallaxStars } from './localStarfieldBuilder';
import { buildMeteorStreakLayer } from './meteorStreakBuilder';
import { buildStellarPhenomenon, type StellarPhenomenonRuntime } from './stellarPhenomenaBuilder';

const SPECTRAL_SURFACE_COLORS: Record<SpectralKey, { core: string; edge: string }> = {
  O: { core: '#C8DCFF', edge: '#5A8BFF' },
  A: { core: '#EEF4FF', edge: '#9BB9FF' },
  G: { core: '#FFF0C9', edge: '#E6B260' },
  K: { core: '#FFD29B', edge: '#D97B34' },
  M: { core: '#FF9A68', edge: '#B5381F' },
};

const PHOTOSPHERE_PRESETS: Record<PhotospherePreset, PhotosphereOptions> = {
  'supergiant-red': { cellScale: 2.3, speed: 0.032, limbPower: 0.85, contrast: 0.92, spotStrength: 0.14 },
  'giant-orange': { cellScale: 4.1, speed: 0.048, limbPower: 0.68, contrast: 0.76, spotStrength: 0.08 },
  'supergiant-blue': { cellScale: 7.4, speed: 0.088, limbPower: 0.44, contrast: 0.46, spotStrength: 0.0 },
  'main-white': { cellScale: 6.2, speed: 0.072, limbPower: 0.50, contrast: 0.52, spotStrength: 0.0 },
  'dwarf-red': { cellScale: 3.3, speed: 0.056, limbPower: 0.96, contrast: 0.84, spotStrength: 0.56 },
};

export interface ObservatoryLayer {
  observatoryGroup: THREE.Group;
  pickProxies: THREE.Mesh[];
  getStarPosition: (id: string, out: THREE.Vector3) => boolean;
  getStarRadius: (id: string) => number;
  getDeepSkyPosition: (id: string, out: THREE.Vector3) => boolean;
  getDeepSkyCameraDistance: (id: string) => number;
  setConstellationsVisible: (visible: boolean) => void;
  setCelestialGridVisible: (visible: boolean) => void;
  setFilter: (filter: ObservatoryFilter) => void;
  setMeteorsEnabled: (enabled: boolean) => void;
  setHighlightTargets: (hoveredId: string | null, selectedId: string | null) => void;
  update: (dt: number, elapsed: number, pixelRatio: number) => void;
  dispose: () => void;
}

export function buildObservatoryLayer(
  pixelRatio: number,
  maxAnisotropy: number,
  isSoftwareGl: boolean,
): ObservatoryLayer {
  const observatoryGroup = new THREE.Group();
  const starMap = new Map<string, ObservatoryStar>();
  const pickProxies: THREE.Mesh[] = [];
  const photospheres: THREE.ShaderMaterial[] = [];
  const coronas: THREE.ShaderMaterial[] = [];
  const phenomena: StellarPhenomenonRuntime[] = [];

  const starSphereGeo = new THREE.SphereGeometry(1, isSoftwareGl ? 20 : 32, isSoftwareGl ? 16 : 24);
  const coronaPlaneGeo = new THREE.PlaneGeometry(2, 2);
  const proxyGeo = new THREE.SphereGeometry(1, 12, 10);
  const proxyMat = new THREE.MeshBasicMaterial({ visible: false });

  const n = OBSERVATORY_STARS.length;
  const haloPos = new Float32Array(n * 3);
  const haloCol = new Float32Array(n * 3);
  const haloSize = new Float32Array(n);
  const haloPhase = new Float32Array(n);
  const haloBright = new Float32Array(n);
  const haloSpike = new Float32Array(n);

  OBSERVATORY_STARS.forEach((star, idx) => {
    starMap.set(star.id, star);
    const spec = SPECTRAL_CLASSES[star.spectralKey];
    const palette = SPECTRAL_SURFACE_COLORS[star.spectralKey];
    const optics = computeStarOptics(star.magnitude);
    const preset = PHOTOSPHERE_PRESETS[star.photospherePreset];

    const i3 = idx * 3;
    haloPos[i3] = star.position[0];
    haloPos[i3 + 1] = star.position[1];
    haloPos[i3 + 2] = star.position[2];
    haloCol[i3] = spec.rgb[0];
    haloCol[i3 + 1] = spec.rgb[1];
    haloCol[i3 + 2] = spec.rgb[2];
    haloSize[idx] = Math.max(1.8, star.visualRadius * 1.32) * optics.haloScale * 1.82;
    haloPhase[idx] = idx * 0.43;
    haloBright[idx] = optics.luminance;
    haloSpike[idx] = optics.spikeStrength;

    const photoGain =
      star.photospherePreset === 'dwarf-red'
        ? 0.64
        : star.photospherePreset === 'supergiant-red'
          ? 0.84
          : 0.78 + optics.luminance * 0.28;

    const photoMat = createPhotosphereMaterial(palette.core, palette.edge, {
      ...preset,
      luminanceGain: photoGain,
      distanceFade: true,
    });
    photospheres.push(photoMat);

    const anchor = new THREE.Group();
    anchor.position.set(...star.position);

    const mesh = new THREE.Mesh(starSphereGeo, photoMat);
    if (star.id === 'vega') {
      mesh.scale.set(star.visualRadius * 1.12, star.visualRadius * 0.88, star.visualRadius * 1.12);
    } else {
      mesh.scale.setScalar(star.visualRadius);
    }
    anchor.add(mesh);

    // Distance-gated radial stellar corona (emerges smoothly on close-up inspection)
    if (star.featured) {
      const coronaMat = createStellarCoronaMaterial(
        palette.core,
        palette.edge,
        star.visualRadius * 3.15,
        idx * 1.37,
      );
      coronas.push(coronaMat);
      anchor.add(new THREE.Mesh(coronaPlaneGeo, coronaMat));
    }

    const phenom = buildStellarPhenomenon(star, starSphereGeo, isSoftwareGl);
    if (phenom) {
      anchor.add(phenom.group);
      phenomena.push(phenom);
    }
    observatoryGroup.add(anchor);

    const proxy = new THREE.Mesh(proxyGeo, proxyMat);
    proxy.position.set(...star.position);
    proxy.scale.setScalar(Math.max(5.8, star.visualRadius * 2.8));
    proxy.layers.set(1);
    proxy.userData = {
      picked: { kind: 'observatory-star', id: star.id } satisfies PickedBody,
      label: `${star.name} · ${star.constellation}`,
    };
    observatoryGroup.add(proxy);
    pickProxies.push(proxy);
  });

  const haloGeo = new THREE.BufferGeometry();
  haloGeo.setAttribute('position', new THREE.BufferAttribute(haloPos, 3));
  haloGeo.setAttribute('color', new THREE.BufferAttribute(haloCol, 3));
  haloGeo.setAttribute('aSize', new THREE.BufferAttribute(haloSize, 1));
  haloGeo.setAttribute('aPhase', new THREE.BufferAttribute(haloPhase, 1));
  haloGeo.setAttribute('aBrightness', new THREE.BufferAttribute(haloBright, 1));
  haloGeo.setAttribute('aSpike', new THREE.BufferAttribute(haloSpike, 1));

  const haloMat = createOpticalStarHaloMaterial(pixelRatio);
  observatoryGroup.add(new THREE.Points(haloGeo, haloMat));

  const localStars = buildLocalParallaxStars(pixelRatio, isSoftwareGl);
  const constellations = buildConstellationLayer(starMap);
  const celestialGrid = buildCelestialGridLayer(255);
  const deepSky = buildDeepSkyLayer(pixelRatio, maxAnisotropy, isSoftwareGl);
  const meteors = buildMeteorStreakLayer();
  observatoryGroup.add(localStars.points, constellations.group, celestialGrid.group, deepSky.group, meteors.group);
  pickProxies.push(...deepSky.pickProxies);

  return {
    observatoryGroup,
    pickProxies,
    getStarPosition(id, out) {
      const found = starMap.get(id);
      if (!found) return false;
      out.set(...found.position);
      return true;
    },
    getStarRadius(id) { return starMap.get(id)?.visualRadius ?? 1.8; },
    getDeepSkyPosition: deepSky.getPosition,
    getDeepSkyCameraDistance: deepSky.getCameraDistance,
    setConstellationsVisible: constellations.setVisible,
    setCelestialGridVisible: celestialGrid.setVisible,
    setMeteorsEnabled: meteors.setEnabled,
    setFilter(filter) {
      haloMat.uniforms.uFilter.value = filter === 'infrared' ? 1 : filter === 'h-alpha' ? 2 : 0;
      deepSky.setFilter(filter);
    },
    setHighlightTargets: constellations.setFocusIds,
    update(dt, elapsed, nextPixelRatio) {
      haloMat.uniforms.uTime.value = elapsed;
      haloMat.uniforms.uPixelRatio.value = nextPixelRatio;
      localStars.update(elapsed, nextPixelRatio);
      for (const mat of photospheres) mat.uniforms.uTime.value = elapsed;
      for (const mat of coronas) mat.uniforms.uTime.value = elapsed;
      for (const p of phenomena) p.update(dt, elapsed);
      constellations.update(dt);
      deepSky.update(dt, elapsed, nextPixelRatio);
      meteors.update(dt);
    },
    dispose() {
      haloGeo.dispose(); haloMat.dispose(); starSphereGeo.dispose(); coronaPlaneGeo.dispose();
      proxyGeo.dispose(); proxyMat.dispose(); localStars.dispose(); constellations.dispose();
      celestialGrid.dispose(); deepSky.dispose(); meteors.dispose();
      for (const p of phenomena) p.dispose();
      for (const mat of photospheres) mat.dispose();
      for (const mat of coronas) mat.dispose();
    },
  };
}
