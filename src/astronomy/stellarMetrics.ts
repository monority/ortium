import type { SpectralKey } from '../data/spectralCatalog';

export const HR_WIDTH = 260;
export const HR_HEIGHT = 88;
export const HR_PAD = { left: 10, right: 10, top: 10, bottom: 18 } as const;

export const SPECTRAL_CSS_VAR: Record<SpectralKey, string> = {
  O: 'var(--mr-spectral-o)',
  A: 'var(--mr-spectral-a)',
  G: 'var(--mr-spectral-g)',
  K: 'var(--mr-spectral-k)',
  M: 'var(--mr-spectral-m)',
};

export function mapTempX(tempK: number): number {
  const minLog = Math.log10(2600);
  const maxLog = Math.log10(35000);
  const clamped = Math.max(2600, Math.min(35000, tempK));
  const t = (maxLog - Math.log10(clamped)) / (maxLog - minLog);
  return HR_PAD.left + t * (HR_WIDTH - HR_PAD.left - HR_PAD.right);
}

export function mapLumY(lumSolar: number): number {
  const minLog = -4;
  const maxLog = 6;
  const clamped = Math.max(1e-4, Math.min(1e6, lumSolar));
  const t = (Math.log10(clamped) - minLog) / (maxLog - minLog);
  return HR_HEIGHT - HR_PAD.bottom - t * (HR_HEIGHT - HR_PAD.top - HR_PAD.bottom);
}

export function formatSolarMetric(value: number, unit: string): string {
  if (value >= 100000) return `${Math.round(value / 1000)}k ${unit}`;
  if (value >= 1000) return `${(value / 1000).toFixed(1)}k ${unit}`;
  if (value >= 100) return `${Math.round(value)} ${unit}`;
  if (value >= 10) return `${value.toFixed(1)} ${unit}`;
  if (value >= 0.1) return `${value.toFixed(2)} ${unit}`;
  return `${value.toFixed(4)} ${unit}`;
}

export function mapScaleDiscRadius(radiusSolar: number): number {
  const solR = 5.5;
  if (radiusSolar < 1) {
    return Math.max(2.2, solR * Math.pow(radiusSolar, 0.45));
  }
  return Math.min(18, solR + Math.log10(radiusSolar) * 4.2);
}
