import * as THREE from 'three';
import type { PlanetKey } from '../../data/celestialCatalog';
import {
  computeSurfaceBuffers,
  type SurfaceWorkerRequest,
  type SurfaceWorkerResponse,
} from './surfaceMapWorker';

export interface DerivedSurfaceMaps {
  normalMap: THREE.DataTexture;
  roughnessMap?: THREE.DataTexture;
  landMask?: THREE.DataTexture;
}

const NORMAL_STRENGTH: Record<PlanetKey | 'moon', number> = {
  mercury: 3.4,
  moon: 3.6,
  mars: 3.0,
  earth: 2.3,
  venus: 0.85,
  jupiter: 0.72,
  saturn: 0.48,
  uranus: 0.32,
  neptune: 0.56,
  pluto: 2.2,
};

let sharedWorker: Worker | null = null;
let workerFailed = false;
let nextJobId = 1;
const pendingJobs = new Map<number, (res: SurfaceWorkerResponse) => void>();

function getSurfaceWorker(): Worker | null {
  if (workerFailed || typeof Worker === 'undefined') return null;
  if (!sharedWorker) {
    try {
      sharedWorker = new Worker(new URL('./surfaceMapWorker.ts', import.meta.url), {
        type: 'module',
      });
      sharedWorker.onmessage = (event: MessageEvent<SurfaceWorkerResponse>) => {
        const resolve = pendingJobs.get(event.data.id);
        if (resolve) {
          pendingJobs.delete(event.data.id);
          resolve(event.data);
        }
      };
      sharedWorker.onerror = () => {
        workerFailed = true;
        sharedWorker?.terminate();
        sharedWorker = null;
      };
    } catch {
      workerFailed = true;
      return null;
    }
  }
  return sharedWorker;
}

function buildLinearDataTexture(
  buffer: ArrayBuffer,
  width: number,
  height: number,
  anisotropy: number,
): THREE.DataTexture {
  const tex = new THREE.DataTexture(new Uint8Array(buffer), width, height, THREE.RGBAFormat);
  tex.flipY = true;
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = anisotropy;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export async function derivePlanetSurfaceMapsAsync(
  sourceTex: THREE.Texture,
  key: PlanetKey | 'moon',
  maxAnisotropy: number,
  isSoftwareGl: boolean,
): Promise<DerivedSurfaceMaps | null> {
  const img = sourceTex.image as HTMLImageElement | HTMLCanvasElement | undefined;
  if (!img || !img.width || !img.height) return null;

  const targetW = Math.min(img.width, isSoftwareGl ? 512 : 1024);
  const targetH = Math.max(2, Math.round((img.height / img.width) * targetW));
  const anisotropy = isSoftwareGl ? 1 : Math.min(8, maxAnisotropy);

  const srcCanvas = document.createElement('canvas');
  srcCanvas.width = targetW;
  srcCanvas.height = targetH;
  const srcCtx = srcCanvas.getContext('2d', { willReadFrequently: true });
  if (!srcCtx) return null;

  srcCtx.drawImage(img, 0, 0, targetW, targetH);
  const rgbaBuffer = srcCtx.getImageData(0, 0, targetW, targetH).data.buffer;

  const req: SurfaceWorkerRequest = {
    id: nextJobId++,
    width: targetW,
    height: targetH,
    strength: NORMAL_STRENGTH[key],
    isEarth: key === 'earth',
    rgbaBuffer,
  };

  const worker = getSurfaceWorker();
  const res: SurfaceWorkerResponse = worker
    ? await new Promise<SurfaceWorkerResponse>((resolve) => {
        pendingJobs.set(req.id, resolve);
        worker.postMessage(req, [req.rgbaBuffer]);
      })
    : computeSurfaceBuffers(req);

  const result: DerivedSurfaceMaps = {
    normalMap: buildLinearDataTexture(res.normalBuffer, res.width, res.height, anisotropy),
  };
  if (res.roughnessBuffer) {
    result.roughnessMap = buildLinearDataTexture(res.roughnessBuffer, res.width, res.height, anisotropy);
  }
  if (res.landBuffer) {
    result.landMask = buildLinearDataTexture(res.landBuffer, res.width, res.height, anisotropy);
  }
  return result;
}
