import {
  formatDiameter,
  type ComparableBody,
  type ScaleComparisonResult,
} from '../data/scaleComparatorCatalog';

function drawBodySphere(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  body: ComparableBody,
) {
  ctx.save();
  ctx.translate(cx, cy);

  const tilt = ((body.axialTiltDeg ?? 0) * Math.PI) / 180;

  // Back half of planetary rings
  if (body.hasRings && body.ringRatio && r >= 8) {
    ctx.save();
    ctx.rotate(Math.min(0.45, tilt * 0.6));
    ctx.strokeStyle = 'rgba(226, 185, 121, 0.34)';
    ctx.lineWidth = Math.max(2, r * 0.24);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * body.ringRatio * 0.72, r * 0.28, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Shaded body disc
  const grad = ctx.createRadialGradient(-r * 0.34, -r * 0.34, r * 0.08, 0, 0, Math.max(2, r));
  grad.addColorStop(0, body.tintA);
  grad.addColorStop(0.68, body.tintB);
  grad.addColorStop(1, '#080b10');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(2.5, r), 0, Math.PI * 2);
  ctx.fill();

  // Crisp subtle limb rim
  ctx.strokeStyle = 'rgba(240, 245, 255, 0.22)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Front half of planetary rings
  if (body.hasRings && body.ringRatio && r >= 8) {
    ctx.save();
    ctx.rotate(Math.min(0.45, tilt * 0.6));
    ctx.strokeStyle = 'rgba(232, 206, 155, 0.52)';
    ctx.lineWidth = Math.max(2, r * 0.24);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * body.ringRatio * 0.72, r * 0.28, 0, 0, Math.PI);
    ctx.stroke();
    ctx.restore();
  }

  // Subtle brass pointer ring when a tiny body is rendered at minimum legible radius
  if (r < 6) {
    ctx.strokeStyle = 'rgba(226, 185, 121, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

export function renderScaleComparisonCanvas(
  canvas: HTMLCanvasElement,
  left: ComparableBody,
  right: ComparableBody,
  comparison: ScaleComparisonResult,
): void {
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(300, Math.round(rect.width || 520));
  const h = Math.max(180, Math.round(rect.height || 220));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  // OLED canvas background + subtle calibration grid
  ctx.fillStyle = '#07090d';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
  ctx.lineWidth = 1;
  const step = 32;
  for (let x = step; x < w; x += step) {
    ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, h); ctx.stroke();
  }
  for (let y = step; y < h; y += step) {
    ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(w, y + 0.5); ctx.stroke();
  }

  const cy = Math.round(h * 0.45);
  const maxR = Math.min(w * 0.175, h * 0.31);
  const leftR = Math.max(2.5, maxR * comparison.leftNorm);
  const rightR = Math.max(2.5, maxR * comparison.rightNorm);
  const leftX = Math.round(w * 0.28);
  const rightX = Math.round(w * 0.72);

  // Center calibration divider
  ctx.strokeStyle = 'rgba(226, 185, 121, 0.22)';
  ctx.setLineDash([3, 4]);
  ctx.beginPath();
  ctx.moveTo(w * 0.5, 18);
  ctx.lineTo(w * 0.5, h - 34);
  ctx.stroke();
  ctx.setLineDash([]);

  drawBodySphere(ctx, leftX, cy, leftR, left);
  drawBodySphere(ctx, rightX, cy, rightR, right);

  // Footer labels
  ctx.textAlign = 'center';
  ctx.font = '600 12px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = '#edf1f7';
  ctx.fillText(left.name, leftX, h - 22);
  ctx.fillText(right.name, rightX, h - 22);

  ctx.font = '500 10px ui-monospace, SFMono-Regular, monospace';
  ctx.fillStyle = '#9aa3b2';
  ctx.fillText(formatDiameter(left.diameterKm), leftX, h - 8);
  ctx.fillText(formatDiameter(right.diameterKm), rightX, h - 8);
}
