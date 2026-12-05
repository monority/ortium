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
  onHover: (label: string | null, picked: PickedBody | null) => void;
}): ProxyPicker {
  const raycaster = new THREE.Raycaster();
  raycaster.layers.set(1);
  const ndc = new THREE.Vector2();

  let downX = 0;
  let downY = 0;
  let lastHoverCheck = 0;
  let lastHoverKey: string | null = null;

  const updateNdc = (clientX: number, clientY: number) => {
    const rect = params.domElement.getBoundingClientRect();
    ndc.x = ((clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
    ndc.y = -((clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1;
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
    params.onHover(null, null);
  };

  const onPointerMove = (event: PointerEvent) => {
    const now = performance.now();
    if (now - lastHoverCheck < 50) return;
    lastHoverCheck = now;

    updateNdc(event.clientX, event.clientY);
    const hit = castFirst();
    const picked = (hit?.userData?.picked as PickedBody | undefined) ?? null;
    const label = (hit?.userData?.label as string | undefined) ?? null;
    const nextKey = picked ? `${picked.kind}:${picked.id}` : null;

    if (nextKey !== lastHoverKey) {
      lastHoverKey = nextKey;
      params.domElement.style.cursor = nextKey ? 'pointer' : 'grab';
      params.onHover(label, picked);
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

  return {
    dispose() {
      params.domElement.removeEventListener('pointermove', onPointerMove);
      params.domElement.removeEventListener('pointerleave', clearHover);
      params.domElement.removeEventListener('pointerdown', onPointerDown);
      params.domElement.removeEventListener('pointerup', onPointerUp);
    },
  };
}
