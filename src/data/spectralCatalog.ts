export type SpectralKey = 'O' | 'A' | 'G' | 'K' | 'M';

export const SPECTRAL_ORDER: readonly SpectralKey[] = ['O', 'A', 'G', 'K', 'M'];

export type PhotospherePreset =
  | 'supergiant-red'
  | 'giant-orange'
  | 'supergiant-blue'
  | 'main-white'
  | 'dwarf-red';

interface SpectralSpec {
  key: SpectralKey;
  label: string;
  kelvin: string;
  hex: string;
  rgb: [number, number, number];
}

export const SPECTRAL_CLASSES: Record<SpectralKey, SpectralSpec> = {
  O: { key: 'O', label: 'Class O · Blue Giant', kelvin: '32,000 K', hex: '#9BB8FF', rgb: [0.61, 0.72, 1.0] },
  A: { key: 'A', label: 'Class A · White-Blue', kelvin: '9,600 K', hex: '#DDE7FF', rgb: [0.87, 0.91, 1.0] },
  G: { key: 'G', label: 'Class G · Solar Gold', kelvin: '5,778 K', hex: '#FFE6B8', rgb: [1.0, 0.9, 0.72] },
  K: { key: 'K', label: 'Class K · Warm Amber', kelvin: '4,300 K', hex: '#FFBE7B', rgb: [1.0, 0.75, 0.48] },
  M: { key: 'M', label: 'Class M · Red Ember', kelvin: '3,100 K', hex: '#FF8663', rgb: [1.0, 0.53, 0.39] },
};

/**
 * Maps apparent astronomical magnitude (-1.5 brightest -> +11.5 faintest)
 * to restrained optical luminance, halo extent, and 4-point diffraction spikes.
 */
export function computeStarOptics(magnitude: number): {
  luminance: number;
  haloScale: number;
  spikeStrength: number;
} {
  const clamped = Math.max(-1.6, Math.min(11.5, magnitude));
  const t = Math.pow(1 - (clamped + 1.6) / 13.1, 2.35);
  return {
    luminance: 0.42 + t * 0.72,
    haloScale: 1.55 + t * 2.45,
    spikeStrength: Math.max(0, (t - 0.32) / 0.68),
  };
}
