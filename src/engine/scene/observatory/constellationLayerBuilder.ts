import * as THREE from 'three';
import type { ObservatoryStar } from '../../../data/celestialCatalog';
import { CONSTELLATION_GROUPS } from '../../../data/deepSkyCatalog';

const BASE_COLOR = new THREE.Color(0x7da4d4);
const ACTIVE_COLOR = new THREE.Color(0xe8be78);

interface GroupEntry {
  id: string;
  starIds: Set<string>;
  deepSkyIds: Set<string>;
  line: THREE.LineSegments;
  material: THREE.LineBasicMaterial;
  currentMix: number;
  currentOpacity: number;
}

export interface ConstellationLayer {
  group: THREE.Group;
  setVisible: (visible: boolean) => void;
  setFocusIds: (hoveredId: string | null, selectedId: string | null) => void;
  update: (dt: number) => void;
  dispose: () => void;
}

function pushFadedEdge(
  verts: number[],
  colors: number[],
  a: ObservatoryStar,
  b: ObservatoryStar,
): void {
  const dx = b.position[0] - a.position[0];
  const dy = b.position[1] - a.position[1];
  const dz = b.position[2] - a.position[2];
  const len = Math.hypot(dx, dy, dz);
  if (len < 1.5) return;

  const inv = 1 / len;
  const nx = dx * inv;
  const ny = dy * inv;
  const nz = dz * inv;

  // Optical standoff gap so constellation filaments never pierce star cores
  const gapA = Math.min(len * 0.22, Math.max(4.5, a.visualRadius * 3.8));
  const gapB = Math.min(len * 0.22, Math.max(4.5, b.visualRadius * 3.8));
  if (gapA + gapB >= len * 0.85) return;

  const p0x = a.position[0] + nx * gapA;
  const p0y = a.position[1] + ny * gapA;
  const p0z = a.position[2] + nz * gapA;
  const p3x = b.position[0] - nx * gapB;
  const p3y = b.position[1] - ny * gapB;
  const p3z = b.position[2] - nz * gapB;

  const p1x = p0x + (p3x - p0x) * 0.22;
  const p1y = p0y + (p3y - p0y) * 0.22;
  const p1z = p0z + (p3z - p0z) * 0.22;
  const p2x = p0x + (p3x - p0x) * 0.78;
  const p2y = p0y + (p3y - p0y) * 0.78;
  const p2z = p0z + (p3z - p0z) * 0.78;

  // 3 sub-segments with vertex fade 0 -> 1 -> 1 -> 0 (invisible tapered tips in additive blend)
  verts.push(p0x, p0y, p0z, p1x, p1y, p1z);
  colors.push(0, 0, 0, 1, 1, 1);

  verts.push(p1x, p1y, p1z, p2x, p2y, p2z);
  colors.push(1, 1, 1, 1, 1, 1);

  verts.push(p2x, p2y, p2z, p3x, p3y, p3z);
  colors.push(1, 1, 1, 0, 0, 0);
}

export function buildConstellationLayer(
  starMap: Map<string, ObservatoryStar>,
): ConstellationLayer {
  const group = new THREE.Group();
  const entries: GroupEntry[] = [];

  for (const cfg of CONSTELLATION_GROUPS) {
    const verts: number[] = [];
    const colors: number[] = [];
    for (const [aId, bId] of cfg.edges) {
      const a = starMap.get(aId);
      const b = starMap.get(bId);
      if (a && b) pushFadedEdge(verts, colors, a, b);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    const material = new THREE.LineBasicMaterial({
      vertexColors: true,
      color: BASE_COLOR.clone(),
      transparent: true,
      opacity: 0.14,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const line = new THREE.LineSegments(geo, material);
    group.add(line);

    entries.push({
      id: cfg.id,
      starIds: new Set(cfg.starIds),
      deepSkyIds: new Set(cfg.linkedDeepSkyIds ?? []),
      line,
      material,
      currentMix: 0,
      currentOpacity: 0.14,
    });
  }

  let hoveredId: string | null = null;
  let selectedId: string | null = null;

  const isHighlighted = (entry: GroupEntry, targetId: string | null): boolean => {
    if (!targetId) return false;
    return entry.starIds.has(targetId) || entry.deepSkyIds.has(targetId);
  };

  return {
    group,
    setVisible(visible) {
      group.visible = visible;
    },
    setFocusIds(nextHover, nextSelect) {
      hoveredId = nextHover;
      selectedId = nextSelect;
    },
    update(dt) {
      if (!group.visible) return;
      const anyActive = entries.some(
        (e) => isHighlighted(e, hoveredId) || isHighlighted(e, selectedId),
      );

      for (const entry of entries) {
        const active = isHighlighted(entry, hoveredId) || isHighlighted(entry, selectedId);
        const targetMix = active ? 1 : 0;
        const targetOpacity = active ? 0.80 : anyActive ? 0.045 : 0.14;

        if (
          Math.abs(entry.currentMix - targetMix) < 0.002 &&
          Math.abs(entry.currentOpacity - targetOpacity) < 0.002
        ) {
          continue;
        }

        entry.currentMix = THREE.MathUtils.damp(entry.currentMix, targetMix, 8.0, dt);
        entry.currentOpacity = THREE.MathUtils.damp(entry.currentOpacity, targetOpacity, 8.0, dt);
        entry.material.color.copy(BASE_COLOR).lerp(ACTIVE_COLOR, entry.currentMix);
        entry.material.opacity = entry.currentOpacity;
      }
    },
    dispose() {
      for (const entry of entries) {
        entry.line.geometry.dispose();
        entry.material.dispose();
      }
    },
  };
}
