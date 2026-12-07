import * as THREE from 'three';

export interface SpacecraftTexturePack {
  solarMap: THREE.CanvasTexture;
  solarBump: THREE.CanvasTexture;
  mliMap: THREE.CanvasTexture;
  mliBump: THREE.CanvasTexture;
  kaptonMap: THREE.CanvasTexture;
  kaptonBump: THREE.CanvasTexture;
  hullMap: THREE.CanvasTexture;
  hullBump: THREE.CanvasTexture;
  goldenRecordMap: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable for procedural spacecraft textures.');
  return [canvas, ctx];
}

function finalizeTexture(canvas: HTMLCanvasElement, isColor: boolean, anisotropy: number, rx = 1, ry = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = anisotropy; tex.needsUpdate = true;
  return tex;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildSolarPair(anisotropy: number): [THREE.CanvasTexture, THREE.CanvasTexture] {
  const [cCol, col] = makeCanvas(256, 512);
  const [cBmp, bmp] = makeCanvas(256, 512);
  col.fillStyle = '#995f24'; col.fillRect(0, 0, 256, 512);
  bmp.fillStyle = '#808080'; bmp.fillRect(0, 0, 256, 512);

  const cw = 256 / 8;
  const ch = 512 / 24;
  for (let r = 0; r < 24; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      col.fillStyle = (r + c) % 2 === 0 ? '#b9772c' : '#a76824';
      col.fillRect(c * cw + 2, r * ch + 1.5, cw - 4, ch - 3);
      bmp.fillStyle = '#c8c8c8';
      bmp.fillRect(c * cw + 2, r * ch + 1.5, cw - 4, ch - 3);
      col.fillStyle = '#d9b574';
      col.fillRect(c * cw + cw * 0.48, r * ch + 2, 1.2, ch - 4);
    }
  }
  col.fillStyle = '#534a40'; col.fillRect(121, 0, 14, 512);
  bmp.fillStyle = '#202020'; bmp.fillRect(121, 0, 14, 512);
  for (let y = 0; y < 512; y += 64) {
    col.fillStyle = '#6f5130'; col.fillRect(0, y, 256, 3);
    bmp.fillStyle = '#383838'; bmp.fillRect(0, y, 256, 3);
  }
  return [finalizeTexture(cCol, true, anisotropy), finalizeTexture(cBmp, false, anisotropy)];
}

function buildCrinkledFoilPair(
  anisotropy: number,
  seed: number,
  palette: [string, string, string],
): [THREE.CanvasTexture, THREE.CanvasTexture] {
  const [cCol, col] = makeCanvas(256, 256);
  const [cBmp, bmp] = makeCanvas(256, 256);
  const rand = mulberry32(seed);
  col.fillStyle = palette[0]; col.fillRect(0, 0, 256, 256);
  bmp.fillStyle = '#808080'; bmp.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 190; i += 1) {
    const cx = rand() * 256;
    const cy = rand() * 256;
    const rad = 10 + rand() * 26;
    const sides = 3 + Math.floor(rand() * 3);
    const angle0 = rand() * Math.PI * 2;
    const lum = Math.floor(75 + rand() * 145);
    col.fillStyle = palette[Math.floor(rand() * palette.length)]; col.globalAlpha = 0.42;
    bmp.fillStyle = `rgb(${lum},${lum},${lum})`; bmp.globalAlpha = 0.6;
    for (const ctx of [col, bmp]) {
      ctx.beginPath();
      for (let s = 0; s < sides; s += 1) {
        const a = angle0 + (s / sides) * Math.PI * 2 + (rand() - 0.5) * 0.4;
        const px = cx + Math.cos(a) * rad;
        const py = cy + Math.sin(a) * rad;
        if (s === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill();
    }
  }
  col.globalAlpha = 1; bmp.globalAlpha = 1;
  col.strokeStyle = 'rgba(255,245,220,0.22)'; bmp.strokeStyle = 'rgba(255,255,255,0.25)';
  col.lineWidth = 1; bmp.lineWidth = 1;
  for (let k = 32; k < 256; k += 64) {
    col.beginPath(); col.moveTo(k, 0); col.lineTo(k, 256); col.stroke();
    bmp.beginPath(); bmp.moveTo(k, 0); bmp.lineTo(k, 256); bmp.stroke();
  }
  return [finalizeTexture(cCol, true, anisotropy), finalizeTexture(cBmp, false, anisotropy)];
}

function buildHullPair(anisotropy: number): [THREE.CanvasTexture, THREE.CanvasTexture] {
  const [cCol, col] = makeCanvas(256, 256);
  const [cBmp, bmp] = makeCanvas(256, 256);
  col.fillStyle = '#dde3ec'; col.fillRect(0, 0, 256, 256);
  bmp.fillStyle = '#9a9a9a'; bmp.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    for (let x = 0; x < 256; x += 64) {
      col.fillStyle = ((x / 64 + y / 32) % 2 === 0) ? '#e6ebf2' : '#cfd7e3';
      col.fillRect(x + 1, y + 1, 62, 30);
      bmp.fillStyle = '#b4b4b4'; bmp.fillRect(x + 2, y + 2, 60, 28);
    }
  }
  col.strokeStyle = '#94a0b2'; bmp.strokeStyle = '#363636';
  col.lineWidth = 1.5; bmp.lineWidth = 2;
  for (let y = 0; y <= 256; y += 32) {
    col.beginPath(); col.moveTo(0, y); col.lineTo(256, y); col.stroke();
    bmp.beginPath(); bmp.moveTo(0, y); bmp.lineTo(256, y); bmp.stroke();
  }
  for (let x = 0; x <= 256; x += 64) {
    col.beginPath(); col.moveTo(x, 0); col.lineTo(x, 256); col.stroke();
    bmp.beginPath(); bmp.moveTo(x, 0); bmp.lineTo(x, 256); bmp.stroke();
  }
  return [finalizeTexture(cCol, true, anisotropy, 2, 2), finalizeTexture(cBmp, false, anisotropy, 2, 2)];
}

function buildGoldenRecordTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 124);
  grad.addColorStop(0, '#f3cf78'); grad.addColorStop(0.55, '#d6a446'); grad.addColorStop(1, '#9c7127');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(65, 42, 10, 0.55)'; ctx.lineWidth = 1.4;
  for (const r of [24, 52, 86, 114]) { ctx.beginPath(); ctx.arc(128, 128, r, 0, Math.PI * 2); ctx.stroke(); }
  for (let i = 0; i < 14; i += 1) {
    const a = (i / 14) * Math.PI * 2 + 0.15;
    const len = 36 + (i % 4) * 16;
    ctx.beginPath(); ctx.moveTo(102, 144); ctx.lineTo(102 + Math.cos(a) * len, 144 + Math.sin(a) * len); ctx.stroke();
  }
  return finalizeTexture(canvas, true, anisotropy);
}

export function createSpacecraftTexturePack(maxAnisotropy: number): SpacecraftTexturePack {
  const aniso = Math.max(1, Math.min(8, maxAnisotropy));
  const [solarMap, solarBump] = buildSolarPair(aniso);
  const [mliMap, mliBump] = buildCrinkledFoilPair(aniso, 1977, ['#d89f38', '#f0c766', '#9f6b1c']);
  const [kaptonMap, kaptonBump] = buildCrinkledFoilPair(aniso, 2021, ['#d6c0d8', '#ead7eb', '#a78eb0']);
  const [hullMap, hullBump] = buildHullPair(aniso);
  const goldenRecordMap = buildGoldenRecordTexture(aniso);
  const all = [solarMap, solarBump, mliMap, mliBump, kaptonMap, kaptonBump, hullMap, hullBump, goldenRecordMap];
  return {
    solarMap, solarBump, mliMap, mliBump, kaptonMap, kaptonBump, hullMap, hullBump, goldenRecordMap,
    dispose() { for (const t of all) t.dispose(); },
  };
}
