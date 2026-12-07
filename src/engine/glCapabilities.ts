import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export interface RendererBundle {
  renderer: THREE.WebGLRenderer;
  isSoftwareGl: boolean;
  isMobileGpu: boolean;
  getEnvMap: () => THREE.Texture;
  disposeEnv: () => void;
}

function detectMobileGpu(isSoftwareGl: boolean): boolean {
  if (isSoftwareGl || typeof window === 'undefined') return false;
  const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const smallViewport = Math.min(window.innerWidth, window.innerHeight) <= 900;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  const lowMem = typeof mem === 'number' && mem <= 4;
  return (coarse && smallViewport) || lowMem;
}

function detectSoftwareGl(): { supported: boolean; isSoftwareGl: boolean } {
  try {
    const probe = document.createElement('canvas');
    const gl =
      (probe.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (probe.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return { supported: false, isSoftwareGl: false };

    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = dbg
      ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '')
      : String(gl.getParameter(gl.RENDERER) || '');

    const isSoftwareGl = /SwiftShader|llvmpipe|Software|Mesa|Microsoft Basic/i.test(rendererStr);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: false };
  }
}

export function createOrtiumRenderer(container: HTMLElement): RendererBundle {
  const { supported, isSoftwareGl } = detectSoftwareGl();
  if (!supported) {
    throw new Error('WebGL2 is unavailable on this device.');
  }
  const isMobileGpu = detectMobileGpu(isSoftwareGl);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: isMobileGpu ? 'default' : 'high-performance',
    alpha: false,
    stencil: false,
  });

  const width = Math.max(container.clientWidth, 1);
  const height = Math.max(container.clientHeight, 1);
  renderer.setSize(width, height);
  const maxDpr = isMobileGpu ? 1.5 : 2;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, maxDpr));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = false;
  renderer.setClearColor(0x050608, 1);

  let envTarget: THREE.WebGLRenderTarget | null = null;

  return {
    renderer,
    isSoftwareGl,
    isMobileGpu,
    getEnvMap() {
      if (!envTarget) {
        const pmrem = new THREE.PMREMGenerator(renderer);
        const roomEnv = new RoomEnvironment();
        envTarget = pmrem.fromScene(roomEnv, 0.04);
        roomEnv.dispose();
        pmrem.dispose();
      }
      return envTarget.texture;
    },
    disposeEnv() {
      envTarget?.dispose();
      envTarget = null;
    },
  };
}

/**
 * Software-GL fenceSync pacer: keeps SwiftShader / llvmpipe main thread responsive
 * without altering scene content, while hardware GPUs run native requestAnimationFrame.
 */
export function createPacedLoop(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean,
  onFrame: (nowMs: number) => void,
): { start: () => void; stop: () => void } {
  let active = false;
  let rafId = 0;
  let timerId = 0;

  const scheduleHardware = () => {
    if (!active) return;
    rafId = requestAnimationFrame((ts) => {
      if (!active) return;
      onFrame(ts);
      scheduleHardware();
    });
  };

  const waitFenceAndSchedule = () => {
    if (!active) return;
    const gl = renderer.getContext();
    if (gl instanceof WebGL2RenderingContext) {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (!active) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        if (!sync || gl.getSyncParameter(sync, gl.SYNC_STATUS) === gl.SIGNALED) {
          if (sync) gl.deleteSync(sync);
          timerId = window.setTimeout(runSoftwareFrame, 80);
        } else {
          timerId = window.setTimeout(poll, 16);
        }
      };
      timerId = window.setTimeout(poll, 16);
      return;
    }
    timerId = window.setTimeout(runSoftwareFrame, 80);
  };

  const runSoftwareFrame = () => {
    if (!active) return;
    onFrame(performance.now());
    waitFenceAndSchedule();
  };

  return {
    start() {
      if (active) return;
      active = true;
      if (isSoftwareGl) {
        runSoftwareFrame();
      } else {
        scheduleHardware();
      }
    },
    stop() {
      active = false;
      if (rafId) cancelAnimationFrame(rafId);
      if (timerId) clearTimeout(timerId);
    },
  };
}
