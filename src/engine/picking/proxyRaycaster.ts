import * as THREE from 'three';
import type { PickedBody } from '../types';

export interface ProxyPicker {
  dispose: () => void;
}

export function createProxyPicker(params: {
  domElement: HTMLElement;
  camera: THREE.Camera;
  getTargets: () => THREE.Object3D[];
  onSelect: (picked: PickedBody | null) => void;
  onHover: (picked: PickedBody | null) => void;
}): ProxyPicker {
  const raycaster = new THREE.Raycaster();
  raycaster.layers.set(1);
  const ndc = new THREE.Vector2();

  let cachedRect = params.domElement.getBoundingClientRect();
  let rectDirty = false;
  let downX = 0;
  let downY = 0;
  let lastHoverCheck = 0;
  let lastHoverKey: string | null = null;

  const markRectDirty = () => { rectDirty = true; };
  const resizeObserver = new ResizeObserver(markRectDirty);
  resizeObserver.observe(params.domElement);

  const updateNdc = (clientX: number, clientY: number) => {
    if (rectDirty || cachedRect.width <= 0 || cachedRect.height <= 0) {
      cachedRect = params.domElement.getBoundingClientRect();
      rectDirty = false;
    }
    ndc.x = ((clientX - cachedRect.left) / Math.max(cachedRect.width, 1)) * 2 - 1;
    ndc.y = -((clientY - cachedRect.top) / Math.max(cachedRect.height, 1)) * 2 + 1;
  };

  const castFirst = (): THREE.Object3D | null => {
    const targets = params.getTargets();
    if (targets.length === 0) return null;
    raycaster.setFromCamera(ndc, params.camera);
    const hits = raycaster.intersectObjects(targets, false);
    return hits.length > 0 ? hits[0].object : null;
  };

  const clearHover = () => {
    if (lastHoverKey === null) return;
    lastHoverKey = null;
    params.domElement.style.cursor = 'grab';
    params.onHover(null);
  };

  const onPointerMove = (event: PointerEvent) => {
    const now = performance.now();
    if (now - lastHoverCheck < 50) return;
    lastHoverCheck = now;

    updateNdc(event.clientX, event.clientY);
    const hit = castFirst();
    const picked = (hit?.userData?.picked as PickedBody | undefined) ?? null;
    const nextKey = picked ? `${picked.kind}:${picked.id}` : null;

    if (nextKey !== lastHoverKey) {
      lastHoverKey = nextKey;
      params.domElement.style.cursor = nextKey ? 'pointer' : 'grab';
      params.onHover(picked);
    }
  };

  const onPointerDown = (event: PointerEvent) => {
    downX = event.clientX;
    downY = event.clientY;
  };

  const onPointerUp = (event: PointerEvent) => {
    if (Math.hypot(event.clientX - downX, event.clientY - downY) > 6) return;
    updateNdc(event.clientX, event.clientY);
    const hit = castFirst();
    const picked = (hit?.userData?.picked as PickedBody | undefined) ?? null;
    params.onSelect(picked);
  };

  params.domElement.style.cursor = 'grab';
  params.domElement.addEventListener('pointermove', onPointerMove);
  params.domElement.addEventListener('pointerleave', clearHover);
  params.domElement.addEventListener('pointerdown', onPointerDown);
  params.domElement.addEventListener('pointerup', onPointerUp);
  window.addEventListener('scroll', markRectDirty, { passive: true });
  window.addEventListener('resize', markRectDirty, { passive: true });

  return {
    dispose() {
      resizeObserver.disconnect();
      params.domElement.removeEventListener('pointermove', onPointerMove);
      params.domElement.removeEventListener('pointerleave', clearHover);
      params.domElement.removeEventListener('pointerdown', onPointerDown);
      params.domElement.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('scroll', markRectDirty);
      window.removeEventListener('resize', markRectDirty);
    },
  };
}
