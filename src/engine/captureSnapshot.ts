export type SnapshotFrameMode = 'signed' | 'raw';

export interface RawSnapshotPayload {
  rawDataUrl: string;
  width: number;
  height: number;
  telemetry: string;
}

export interface SignedCardMeta {
  title: string;
  subtitle: string;
  telemetry: string;
  utcDate: string;
}

function drawOrtiumEmblem(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = '#E2B979';
  ctx.fillStyle = '#E2B979';

  ctx.lineWidth = Math.max(1.2, radius * 0.095);
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.64, 0, Math.PI * 2);
  ctx.stroke();

  ctx.save();
  ctx.rotate((-41 * Math.PI) / 180);
  ctx.lineWidth = Math.max(1.1, radius * 0.085);
  ctx.beginPath();
  ctx.ellipse(0, 0, radius * 0.94, radius * 0.35, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  const outer = radius * 0.44;
  const diag = radius * 0.28;
  const inner = radius * 0.09;
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const a = (i * Math.PI) / 4;
    const tip = i % 2 === 0 ? outer : diag;
    const aMid = a + Math.PI / 8;
    const tx = Math.cos(a) * tip;
    const ty = Math.sin(a) * tip;
    const ix = Math.cos(aMid) * inner;
    const iy = Math.sin(aMid) * inner;
    if (i === 0) ctx.moveTo(tx, ty);
    else ctx.lineTo(tx, ty);
    ctx.lineTo(ix, iy);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function composeSignedSnapshot(
  rawDataUrl: string,
  meta: SignedCardMeta,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const w = img.naturalWidth || 1280;
      const h = img.naturalHeight || 720;
      const barH = Math.max(64, Math.round(h * 0.11));
      const padX = Math.max(24, Math.round(w * 0.028));

      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h + barH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(rawDataUrl);
        return;
      }

      ctx.fillStyle = '#050608';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, w, h);

      ctx.fillStyle = '#080A0F';
      ctx.fillRect(0, h, w, barH);
      ctx.fillStyle = '#242936';
      ctx.fillRect(0, h, w, 1);

      const emblemR = Math.round(barH * 0.25);
      const midY = h + Math.round(barH * 0.5);
      drawOrtiumEmblem(ctx, padX + emblemR, midY, emblemR);

      const textX = padX + emblemR * 2 + Math.round(barH * 0.22);
      const titleSize = Math.max(13, Math.round(barH * 0.24));
      const subSize = Math.max(10, Math.round(barH * 0.165));

      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ECEFF4';
      ctx.font = `600 ${titleSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.fillText(`ORTIUM  ·  ${meta.title}`, textX, midY - subSize * 0.62);

      ctx.fillStyle = '#9BA3B4';
      ctx.font = `400 ${subSize}px "JetBrains Mono", ui-monospace, monospace`;
      ctx.fillText(meta.subtitle, textX, midY + subSize * 0.78);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#E2B979';
      ctx.font = `500 ${subSize}px "JetBrains Mono", ui-monospace, monospace`;
      ctx.fillText(meta.telemetry, w - padX, midY - subSize * 0.62);

      ctx.fillStyle = '#757E91';
      ctx.fillText(meta.utcDate, w - padX, midY + subSize * 0.78);

      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => reject(new Error('Failed to load captured frame.'));
    img.src = rawDataUrl;
  });
}

export function slugifyFilename(label: string, date = new Date()): string {
  const clean = label
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36);
  const stamp = date.toISOString().slice(0, 10);
  return `ortium-${clean || 'capture'}-${stamp}.png`;
}

export function downloadSnapshotPng(dataUrl: string, label: string): void {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = slugifyFilename(label);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function copySnapshotPng(dataUrl: string): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.clipboard?.write || typeof ClipboardItem === 'undefined') {
    return false;
  }
  try {
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    return true;
  } catch {
    return false;
  }
}
