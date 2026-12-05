import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { directionToRaDec } from '../../data/j2000Projection';
import type { OrtiumMode } from '../types';

const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _delta = new THREE.Vector3();

const BASE_FOV = 46;
const WARP_FOV = 52;
const NAV_KEYS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyQ', 'KeyE']);

const MODE_PRESETS: Record<
  OrtiumMode,
  { pos: [number, number, number]; target: [number, number, number]; min: number; max: number }
> = {
  // Centered inside J2000 celestial sphere facing winter Milky Way, Orion, Sirius, Taurus, M1 & Pleiades
  observatory: { pos: [28, 3, 5], target: [0, 0, 0], min: 5.5, max: 520 },
  system: { pos: [0, 126, 284], target: [0, 0, 0], min: 3.2, max: 720 },
  vault: { pos: [0, 38, 195], target: [0, 0, 0], min: 6.0, max: 380 },
};

export interface CameraController {
  camera: THREE.PerspectiveCamera;
  setModeView: (mode: OrtiumMode, immediate?: boolean) => void;
  flyTo: (target: THREE.Vector3, offsetDistance: number) => void;
  followPosition: (target: THREE.Vector3, deltaMove: THREE.Vector3) => void;
  resetView: (mode: OrtiumMode) => void;
  getDistanceToTarget: () => number;
  formatTelemetry: (mode: OrtiumMode) => string;
  resize: (width: number, height: number) => void;
  update: (dt: number) => void;
  dispose: () => void;
}

export function createCameraController(
  domElement: HTMLElement,
  width: number,
  height: number,
  onUserInteract?: () => void,
): CameraController {
  const camera = new THREE.PerspectiveCamera(BASE_FOV, Math.max(width, 1) / Math.max(height, 1), 0.35, 2600);
  const controls = new OrbitControls(camera, domElement);
  domElement.style.touchAction = 'none';
  controls.enableDamping = true;
  controls.dampingFactor = 0.055;
  controls.rotateSpeed = 0.62;
  controls.zoomSpeed = 0.88;
  controls.panSpeed = 0.68;
  controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_ROTATE };
  const isCoarsePointer = typeof window !== 'undefined' && (window.matchMedia?.('(pointer: coarse)').matches ?? false);

  const goalPos = new THREE.Vector3();
  const goalTarget = new THREE.Vector3();
  let isFlying = false;
  let userDragging = false;
  let ptrX = 0;
  let ptrY = 0;
  let smoothPtrX = 0;
  let smoothPtrY = 0;

  const onControlStart = () => {
    isFlying = false;
    userDragging = true;
    onUserInteract?.();
  };
  const onControlEnd = () => {
    userDragging = false;
  };
  controls.addEventListener('start', onControlStart);
  controls.addEventListener('end', onControlEnd);

  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    ptrX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
    ptrY = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
  };
  if (!isCoarsePointer) window.addEventListener('pointermove', onPointerMove, { passive: true });

  const pressedKeys = new Set<string>();
  const onKeyDown = (e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || e.metaKey || e.ctrlKey || e.altKey) return;
    if (NAV_KEYS.has(e.code)) {
      pressedKeys.add(e.code);
      isFlying = false;
      onUserInteract?.();
    }
  };
  const onKeyUp = (e: KeyboardEvent) => pressedKeys.delete(e.code);
  const onBlur = () => pressedKeys.clear();

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);

  const setModeView = (mode: OrtiumMode, immediate = false) => {
    const preset = MODE_PRESETS[mode];
    controls.minDistance = preset.min;
    controls.maxDistance = preset.max;
    goalPos.set(...preset.pos);
    goalTarget.set(...preset.target);
    if (immediate) {
      camera.position.copy(goalPos);
      controls.target.copy(goalTarget);
      controls.update();
      isFlying = false;
    } else {
      isFlying = true;
    }
  };

  // Cinematic opening arrival dolly facing J2000 Orion / M42 / Sirius winter panorama
  const initial = MODE_PRESETS.observatory;
  controls.minDistance = initial.min;
  controls.maxDistance = initial.max;
  camera.position.set(46, 7, 12);
  controls.target.set(...initial.target);
  goalPos.set(...initial.pos);
  goalTarget.set(...initial.target);
  isFlying = true;

  return {
    camera,
    setModeView,
    flyTo(target, offsetDistance) {
      goalTarget.copy(target);
      _delta.subVectors(camera.position, target);
      if (_delta.lengthSq() < 0.25) _delta.subVectors(camera.position, controls.target);
      if (_delta.lengthSq() < 0.01) _delta.set(0.35, 0.25, 1);
      _delta.normalize().multiplyScalar(offsetDistance);
      _delta.y = Math.max(_delta.y, offsetDistance * 0.18);
      goalPos.copy(target).add(_delta);
      isFlying = true;
    },
    followPosition(target, deltaMove) {
      if (isFlying) { goalTarget.copy(target); goalPos.add(deltaMove); }
      else { controls.target.add(deltaMove); camera.position.add(deltaMove); }
    },
    resetView(mode) {
      setModeView(mode, false);
    },
    getDistanceToTarget() {
      return camera.position.distanceTo(controls.target);
    },
    formatTelemetry(mode) {
      const dist = camera.position.distanceTo(controls.target);
      if (mode === 'system') return `HELIOCENTRIC · DIST ${(dist / 66).toFixed(2)} AU`;
      camera.getWorldDirection(_forward);
      const { raHours, decDeg } = directionToRaDec(_forward.x, _forward.y, _forward.z);
      const h = Math.floor(raHours);
      const m = Math.floor((raHours - h) * 60);
      return `${mode === 'vault' ? 'VAULT' : 'J2000'} · RA ${String(h).padStart(2, '0')}h${String(m).padStart(2, '0')}m · DEC ${decDeg >= 0 ? '+' : '-'}${Math.abs(decDeg).toFixed(1)}°`;
    },
    resize(nextW, nextH) {
      camera.aspect = Math.max(nextW, 1) / Math.max(nextH, 1);
      camera.updateProjectionMatrix();
    },
    update(dt) {
      let targetFov = BASE_FOV;
      if (isFlying) {
        const distSq = camera.position.distanceToSquared(goalPos);
        if (distSq > 450) targetFov = WARP_FOV;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, goalPos.x, 4.2, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, goalPos.y, 4.2, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, goalPos.z, 4.2, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, goalTarget.x, 4.2, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, goalTarget.y, 4.2, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, goalTarget.z, 4.2, dt);
        if (distSq < 0.08 && controls.target.distanceToSquared(goalTarget) < 0.08) isFlying = false;
      } else if (pressedKeys.size > 0) {
        const speed = 72 * dt;
        camera.getWorldDirection(_forward);
        _right.crossVectors(_forward, _up).normalize();
        _delta.set(0, 0, 0);
        if (pressedKeys.has('KeyW')) _delta.addScaledVector(_forward, speed);
        if (pressedKeys.has('KeyS')) _delta.addScaledVector(_forward, -speed);
        if (pressedKeys.has('KeyD')) _delta.addScaledVector(_right, speed);
        if (pressedKeys.has('KeyA')) _delta.addScaledVector(_right, -speed);
        if (pressedKeys.has('KeyE')) _delta.y += speed * 0.75;
        if (pressedKeys.has('KeyQ')) _delta.y -= speed * 0.75;
        camera.position.add(_delta);
        controls.target.add(_delta);
      } else if (!userDragging && !isCoarsePointer) {
        // Scale cursor micro-parallax by target distance so close-up inspections stay rock-steady
        const distScale = THREE.MathUtils.clamp(camera.position.distanceTo(controls.target) / 180, 0.08, 1.0);
        const prevX = smoothPtrX;
        const prevY = smoothPtrY;
        smoothPtrX = THREE.MathUtils.damp(smoothPtrX, ptrX, 2.2, dt);
        smoothPtrY = THREE.MathUtils.damp(smoothPtrY, ptrY, 2.2, dt);
        const dx = (smoothPtrX - prevX) * 4.5 * distScale;
        const dy = (smoothPtrY - prevY) * -2.8 * distScale;
        if (Math.abs(dx) > 0.0001 || Math.abs(dy) > 0.0001) {
          camera.getWorldDirection(_forward);
          _right.crossVectors(_forward, _up).normalize();
          camera.position.addScaledVector(_right, dx);
          camera.position.y += dy;
        }
      }

      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 5.5, dt);
        camera.updateProjectionMatrix();
      }
      controls.update();
    },
    dispose() {
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('end', onControlEnd);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      controls.dispose();
    },
  };
}
