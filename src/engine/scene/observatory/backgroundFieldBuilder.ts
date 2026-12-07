import * as THREE from 'three';
import { createStarfieldMaterial } from '../../shaders/starfieldShader';

// Authentic Harvard blackbody B-V palette (ice-blue O/B -> crystal A/F -> ivory G -> amber K -> copper M)
const FIELD_PALETTE: ReadonlyArray<readonly [number, number, number]> = [
  [0.68, 0.83, 1.00],
  [0.86, 0.92, 1.00],
  [0.98, 0.98, 1.00],
  [1.00, 0.94, 0.83],
  [1.00, 0.82, 0.62],
  [0.98, 0.68, 0.50],
];

// Exact J2000 Galactic frame basis (matches nebulaShader.ts & localStarfieldBuilder.ts 1:1)
const GAL_EAST = new THREE.Vector3(0.4450, 0.7469, -0.4940).normalize();
const GAL_UP = new THREE.Vector3(0.1981, 0.4560, 0.8677).normalize();
const GAL_CENTER = new THREE.Vector3(0.8734, -0.4839, 0.0550).normalize();

export function createBackgroundStarfield(
  pixelRatio: number,
  count: number,
): THREE.Points {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);
  const brightness = new Float32Array(count);

  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // 62% dense J2000 Milky Way star river + 28% all-sky photographic stars + 10% mid-field 3D parallax
  const galacticCutoff = Math.floor(count * 0.62);
  const haloCutoff = Math.floor(count * 0.90);
  const tmp = new THREE.Vector3();

  for (let i = 0; i < count; i += 1) {
    let theta = rand() * Math.PI * 2;
    let tint: readonly [number, number, number];
    let size: number;
    let bright: number;

    if (i < galacticCutoff) {
      // Stratum A: True 3D J2000 Milky Way star river with Sagittarius bulge & Cygnus/Carina clouds
      const bulgeBias = rand();
      if (bulgeBias < 0.34) {
        // Concentrate rich golden star clouds toward Sagittarius Galactic Center (theta near 0)
        theta = (rand() + rand() + rand() - 1.5) * 1.15;
      }
      const radius = 520 + rand() * 560;
      const towardCore = Math.max(0, Math.cos(theta));
      const bandWidth = 0.16 + towardCore * 0.11;
      const cloudWave = Math.sin(theta * 3.0 + 0.6) * 0.022 + Math.cos(theta * 5.0 - 0.8) * 0.014;
      let lat = (rand() + rand() + rand() - 1.5) * bandWidth + cloudWave;

      // Carve authentic Great Rift dark molecular dust gap near galactic equator
      const riftWidth = 0.024 + towardCore * 0.020;
      if (Math.abs(lat - cloudWave * 0.5) < riftWidth && rand() < 0.72) {
        lat += (lat >= 0 ? 1 : -1) * (riftWidth + rand() * 0.052);
      }

      const cosLat = Math.cos(lat);
      const gx = Math.sin(theta) * cosLat * radius;
      const gy = Math.sin(lat) * radius;
      const gz = -Math.cos(theta) * cosLat * radius;
      tmp
        .set(0, 0, 0)
        .addScaledVector(GAL_EAST, gx)
        .addScaledVector(GAL_UP, gy)
        .addScaledVector(GAL_CENTER, -gz);

      tint = towardCore > 0.38 && rand() < 0.60
        ? FIELD_PALETTE[3 + Math.floor(rand() * 2)]
        : FIELD_PALETTE[Math.floor(rand() * 4)];
      const mag = Math.pow(rand(), 4.8);
      size = 0.52 + mag * 1.78;
      bright = 0.10 + mag * (0.74 + towardCore * 0.24);
    } else if (i < haloCutoff) {
      // Stratum B: Deep all-sky stars following true steep logarithmic magnitude curve
      const radius = 480 + rand() * 580;
      const u = rand() * 2 - 1;
      const rPlane = Math.sqrt(Math.max(0, 1 - u * u));
      tmp.set(Math.cos(theta) * rPlane * radius, u * radius, Math.sin(theta) * rPlane * radius);

      tint = FIELD_PALETTE[Math.floor(rand() * FIELD_PALETTE.length)];
      const mag = Math.pow(rand(), 5.3);
      size = 0.56 + mag * 2.05;
      bright = 0.12 + mag * 0.86;
    } else {
      // Stratum C: Mid-field 3D parallax stars (r = 140..370) for visceral depth when panning
      const radius = 140 + rand() * 230;
      const u = rand() * 2 - 1;
      const rPlane = Math.sqrt(Math.max(0, 1 - u * u));
      tmp.set(Math.cos(theta) * rPlane * radius, u * radius, Math.sin(theta) * rPlane * radius);

      tint = FIELD_PALETTE[1 + Math.floor(rand() * 4)];
      const mag = Math.pow(rand(), 4.0);
      size = 0.48 + mag * 1.18;
      bright = 0.11 + mag * 0.48;
    }

    const i3 = i * 3;
    positions[i3] = tmp.x;
    positions[i3 + 1] = tmp.y;
    positions[i3 + 2] = tmp.z;
    colors[i3] = tint[0];
    colors[i3 + 1] = tint[1];
    colors[i3 + 2] = tint[2];
    sizes[i] = size;
    phases[i] = rand();
    brightness[i] = bright;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  geo.setAttribute('aBrightness', new THREE.BufferAttribute(brightness, 1));

  const points = new THREE.Points(geo, createStarfieldMaterial(pixelRatio));
  points.frustumCulled = false;
  points.renderOrder = -8;
  return points;
}
