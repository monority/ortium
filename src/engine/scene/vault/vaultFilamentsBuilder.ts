import * as THREE from 'three';
import type { VaultStarDTO } from '../../types';

const MAX_LINK_DISTANCE = 52;
const MAX_LINKS_PER_STAR = 2;

export function buildVaultFilaments(stars: VaultStarDTO[]): THREE.LineSegments | null {
  if (stars.length < 2) return null;

  const verts: number[] = [];
  const colors: number[] = [];
  const maxDistSq = MAX_LINK_DISTANCE * MAX_LINK_DISTANCE;

  for (let i = 0; i < stars.length; i += 1) {
    const a = stars[i];
    let linked = 0;

    for (let j = i + 1; j < stars.length && linked < MAX_LINKS_PER_STAR; j += 1) {
      const b = stars[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dz = b.z - a.z;
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 > maxDistSq || d2 < 9) continue;

      const len = Math.sqrt(d2);
      const inv = 1 / len;
      const nx = dx * inv;
      const ny = dy * inv;
      const nz = dz * inv;

      // Optical standoff gap so Vault filaments never pierce star cores
      const gap = Math.min(len * 0.24, 5.2);
      const p0x = a.x + nx * gap;
      const p0y = a.y + ny * gap;
      const p0z = a.z + nz * gap;
      const p3x = b.x - nx * gap;
      const p3y = b.y - ny * gap;
      const p3z = b.z - nz * gap;

      const p1x = p0x + (p3x - p0x) * 0.24;
      const p1y = p0y + (p3y - p0y) * 0.24;
      const p1z = p0z + (p3z - p0z) * 0.24;
      const p2x = p0x + (p3x - p0x) * 0.76;
      const p2y = p0y + (p3y - p0y) * 0.76;
      const p2z = p0z + (p3z - p0z) * 0.76;

      const s = (1 - len / MAX_LINK_DISTANCE) * 0.56;
      const r1 = 0.54 * s;
      const g1 = 0.72 * s;
      const b1 = 0.95 * s;
      const r2 = 0.90 * s;
      const g2 = 0.74 * s;
      const b2 = 0.48 * s;

      // 3 tapered sub-segments (0 -> color -> color -> 0) for seamless additive fade
      verts.push(p0x, p0y, p0z, p1x, p1y, p1z);
      colors.push(0, 0, 0, r1, g1, b1);
      verts.push(p1x, p1y, p1z, p2x, p2y, p2z);
      colors.push(r1, g1, b1, r2, g2, b2);
      verts.push(p2x, p2y, p2z, p3x, p3y, p3z);
      colors.push(r2, g2, b2, 0, 0, 0);

      linked += 1;
    }
  }

  if (verts.length === 0) return null;

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

  const mat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.52,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  return new THREE.LineSegments(geo, mat);
}
