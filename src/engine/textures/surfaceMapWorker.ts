export interface SurfaceWorkerRequest {
  id: number;
  width: number;
  height: number;
  strength: number;
  isEarth: boolean;
  rgbaBuffer: ArrayBuffer;
}

export interface SurfaceWorkerResponse {
  id: number;
  width: number;
  height: number;
  normalBuffer: ArrayBuffer;
  roughnessBuffer?: ArrayBuffer;
  landBuffer?: ArrayBuffer;
}

function classifyEarthPixel(r: number, g: number, b: number): { isOcean: boolean; isIce: boolean } {
  const isIce = r > 182 && g > 182 && b > 184 && Math.abs(r - b) < 26;
  const isOcean =
    !isIce &&
    ((b > r + 10 && b >= g - 6 && r < 118 && g < 162) ||
      (b > r * 1.18 && r < 72 && g < 110));
  return { isOcean, isIce };
}

export function computeSurfaceBuffers(req: SurfaceWorkerRequest): SurfaceWorkerResponse {
  const { id, width, height, strength, isEarth, rgbaBuffer } = req;
  const srcData = new Uint8ClampedArray(rgbaBuffer);
  const pixelCount = width * height;

  const lum = new Float32Array(pixelCount);
  const earthOcean = isEarth ? new Uint8Array(pixelCount) : null;
  const earthIce = isEarth ? new Uint8Array(pixelCount) : null;

  for (let i = 0; i < pixelCount; i += 1) {
    const o = i * 4;
    const r = srcData[o];
    const g = srcData[o + 1];
    const b = srcData[o + 2];
    lum[i] = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

    if (earthOcean && earthIce) {
      const cls = classifyEarthPixel(r, g, b);
      earthOcean[i] = cls.isOcean ? 1 : 0;
      earthIce[i] = cls.isIce ? 1 : 0;
    }
  }

  const normalOut = new Uint8Array(pixelCount * 4);
  for (let y = 0; y < height; y += 1) {
    const ym = y > 0 ? y - 1 : 0;
    const yp = y < height - 1 ? y + 1 : height - 1;
    const row = y * width;
    const rowM = ym * width;
    const rowP = yp * width;

    for (let x = 0; x < width; x += 1) {
      const xm = x === 0 ? width - 1 : x - 1;
      const xp = x === width - 1 ? 0 : x + 1;

      const tl = lum[rowM + xm];
      const t = lum[rowM + x];
      const tr = lum[rowM + xp];
      const l = lum[row + xm];
      const r = lum[row + xp];
      const bl = lum[rowP + xm];
      const b = lum[rowP + x];
      const br = lum[rowP + xp];

      const idx = row + x;
      const s = earthOcean && earthOcean[idx] ? strength * 0.08 : strength;
      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * s;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * s;
      const invLen = 1 / Math.hypot(-dx, -dy, 1);

      const o = idx * 4;
      normalOut[o] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      normalOut[o + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255);
      normalOut[o + 2] = Math.round((invLen * 0.5 + 0.5) * 255);
      normalOut[o + 3] = 255;
    }
  }

  if (!isEarth || !earthOcean || !earthIce) {
    return { id, width, height, normalBuffer: normalOut.buffer };
  }

  const roughOut = new Uint8Array(pixelCount * 4);
  const landOut = new Uint8Array(pixelCount * 4);
  for (let i = 0; i < pixelCount; i += 1) {
    const o = i * 4;
    const ocean = earthOcean[i] === 1;
    const ice = earthIce[i] === 1;
    const rVal = ocean ? 41 : ice ? 118 : 228;
    roughOut[o] = rVal;
    roughOut[o + 1] = rVal;
    roughOut[o + 2] = rVal;
    roughOut[o + 3] = 255;

    const lVal = ocean || ice ? 0 : 255;
    landOut[o] = lVal;
    landOut[o + 1] = lVal;
    landOut[o + 2] = lVal;
    landOut[o + 3] = 255;
  }

  return {
    id,
    width,
    height,
    normalBuffer: normalOut.buffer,
    roughnessBuffer: roughOut.buffer,
    landBuffer: landOut.buffer,
  };
}

// Worker runtime listener (no-op when imported directly as fallback)
if (typeof self !== 'undefined' && typeof (self as { postMessage?: unknown }).postMessage === 'function' && typeof document === 'undefined') {
  self.onmessage = (event: MessageEvent<SurfaceWorkerRequest>) => {
    const res = computeSurfaceBuffers(event.data);
    const transfers: Transferable[] = [res.normalBuffer];
    if (res.roughnessBuffer) transfers.push(res.roughnessBuffer);
    if (res.landBuffer) transfers.push(res.landBuffer);
    (self as unknown as Worker).postMessage(res, transfers);
  };
}
