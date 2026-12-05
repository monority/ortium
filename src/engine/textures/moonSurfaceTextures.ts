import * as THREE from 'three';

export type ProceduralMoonKind =
  | 'io'
  | 'europa'
  | 'ganymede'
  | 'callisto'
  | 'titan'
  | 'enceladus'
  | 'pluto'
  | 'charon';

function fract(x: number): number {
  return x - Math.floor(x);
}

function hash3(x: number, y: number, z: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return fract(n);
}

function vNoise3(x: number, y: number, z: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fy = y - iy;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const uz = fz * fz * (3 - 2 * fz);

  const n000 = hash3(ix, iy, iz);
  const n100 = hash3(ix + 1, iy, iz);
  const n010 = hash3(ix, iy + 1, iz);
  const n110 = hash3(ix + 1, iy + 1, iz);
  const n001 = hash3(ix, iy, iz + 1);
  const n101 = hash3(ix + 1, iy, iz + 1);
  const n011 = hash3(ix, iy + 1, iz + 1);
  const n111 = hash3(ix + 1, iy + 1, iz + 1);

  const nx00 = n000 + (n100 - n000) * ux;
  const nx10 = n010 + (n110 - n010) * ux;
  const nx01 = n001 + (n101 - n001) * ux;
  const nx11 = n011 + (n111 - n011) * ux;
  const nxy0 = nx00 + (nx10 - nx00) * uy;
  const nxy1 = nx01 + (nx11 - nx01) * uy;
  return nxy0 + (nxy1 - nxy0) * uz;
}

function fbm3(x: number, y: number, z: number): number {
  return (
    vNoise3(x, y, z) * 0.54 +
    vNoise3(x * 2.1 + 3.1, y * 2.1 - 1.7, z * 2.1 + 2.4) * 0.30 +
    vNoise3(x * 4.3 - 2.2, y * 4.3 + 4.1, z * 4.3 - 1.3) * 0.16
  );
}

function sampleMoonColor(
  kind: ProceduralMoonKind,
  dx: number,
  dy: number,
  dz: number,
): [number, number, number] {
  const n1 = fbm3(dx * 3.8, dy * 3.8, dz * 3.8);
  const n2 = fbm3(dx * 9.5 + 4.2, dy * 9.5 - 2.1, dz * 9.5 + 1.8);

  if (kind === 'io') {
    // Volcanic sulfur plains, orange pyroclastic rings, dark basalt calderas
    const caldera = n2 > 0.72 ? (n2 - 0.72) * 3.2 : 0;
    const r = 228 - caldera * 165 + (n1 - 0.5) * 44;
    const g = 196 - caldera * 155 + (n1 - 0.5) * 58;
    const b = 82 - caldera * 56 + (n2 - 0.5) * 35;
    return [r, g, b];
  }

  if (kind === 'europa') {
    // High-albedo icy crust laced with reddish-brown tectonic lineae fractures
    const crackA = Math.abs(Math.sin((dx * 7.2 + dy * 4.1 + n1 * 2.4) * Math.PI));
    const crackB = Math.abs(Math.sin((dz * 8.4 - dy * 5.2 + n2 * 1.9) * Math.PI));
    const lineae = (crackA < 0.085 ? 1 : 0) * 0.7 + (crackB < 0.07 ? 1 : 0) * 0.6;
    const frost = 216 + n1 * 32;
    return [
      frost - lineae * 54,
      frost - 4 - lineae * 98,
      frost + 6 - lineae * 124,
    ];
  }

  if (kind === 'ganymede') {
    // Dark ancient regolith contrast against bright grooved ice troughs
    const bright = n1 > 0.51 ? 1 : 0.45;
    const groove = Math.sin((dy * 18 + n2 * 5.5) * Math.PI) * 14 * bright;
    const base = (92 + bright * 74) + groove;
    return [base + 8, base + 4, base - 2];
  }

  if (kind === 'callisto') {
    // Dark carbonaceous surface punctuated by bright icy impact craters
    const crater = n2 > 0.77 ? (n2 - 0.77) * 460 : 0;
    const base = 66 + n1 * 42 + crater;
    return [base + 6, base + 2, base - 2];
  }

  if (kind === 'enceladus') {
    // Brilliant fresh water-ice reflector with subtle south-polar blue tiger stripes
    const south = dy < -0.52 ? Math.abs(Math.sin((dx * 10 + dz * 9 + n1 * 1.5) * Math.PI)) : 1;
    const stripe = south < 0.14 ? 1 : 0;
    const ice = 224 + n1 * 26;
    return [ice - stripe * 62, ice - stripe * 28, ice + 4];
  }

  if (kind === 'pluto') {
    // Rusty Cthulhu Macula tholin band + bright cream nitrogen-ice Tombaugh Regio heart
    const heartDist = Math.hypot((dx - 0.82) * 1.4, (dy - 0.14) * 1.6, dz * 1.15);
    const heart = heartDist < 0.56 ? Math.pow(1 - heartDist / 0.56, 0.7) : 0;
    const tholin = dy > -0.25 && dy < 0.18 && dx < 0.25 ? (1 - n1 * 0.6) * 0.55 : 0;
    const r = 192 + n1 * 34 - tholin * 68 + heart * 46;
    const g = 166 + n1 * 30 - tholin * 88 + heart * 62;
    const b = 142 + n2 * 24 - tholin * 82 + heart * 74;
    return [r, g, b];
  }

  if (kind === 'charon') {
    // Pale grey water-ice plains crowned by dark reddish Mordor Macula north polar cap
    const cap = dy > 0.64 ? Math.min(1, (dy - 0.64) * 3.8) : 0;
    const crater = n2 > 0.74 ? (n2 - 0.74) * 180 : 0;
    const base = 142 + n1 * 34 + crater;
    return [base - cap * 32, base - 2 - cap * 62, base - 4 - cap * 68];
  }

  // Titan: dense golden-amber photochemical nitrogen-methane haze bands
  const band = Math.sin(dy * 7.5 + n1 * 1.8) * 14;
  const polarHood = dy > 0.68 ? (dy - 0.68) * 75 : 0;
  return [
    218 + band - polarHood * 0.7,
    162 + band * 0.8 - polarHood * 0.65,
    82 + band * 0.4 - polarHood * 0.35,
  ];
}

export function createProceduralMoonTexture(
  kind: ProceduralMoonKind,
  isSoftwareGl: boolean,
): THREE.CanvasTexture {
  const w = isSoftwareGl ? 128 : 256;
  const h = w / 2;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const img = ctx.createImageData(w, h);
    const data = img.data;
    for (let y = 0; y < h; y += 1) {
      const phi = ((y + 0.5) / h) * Math.PI;
      const sinPhi = Math.sin(phi);
      const dy = Math.cos(phi);
      for (let x = 0; x < w; x += 1) {
        const theta = ((x + 0.5) / w) * Math.PI * 2;
        const dx = sinPhi * Math.cos(theta);
        const dz = sinPhi * Math.sin(theta);
        const [r, g, b] = sampleMoonColor(kind, dx, dy, dz);
        const o = (y * w + x) * 4;
        data[o] = Math.max(0, Math.min(255, Math.round(r)));
        data[o + 1] = Math.max(0, Math.min(255, Math.round(g)));
        data[o + 2] = Math.max(0, Math.min(255, Math.round(b)));
        data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}
