export type ScaleMode = 'linear' | 'log';

export interface ComparableBody {
  id: string;
  name: string;
  category: 'Star' | 'Planet' | 'Moon' | 'Comet' | 'Spacecraft';
  diameterKm: number;
  massEarth: string;
  gravityLabel: string;
  tempLabel: string;
  distanceLabel: string;
  tintA: string;
  tintB: string;
  hasRings?: boolean;
  ringRatio?: number;
  axialTiltDeg?: number;
}

export interface ScaleComparisonResult {
  ratio: number;
  ratioLabel: string;
  leftNorm: number;
  rightNorm: number;
  largerSide: 'left' | 'right' | 'equal';
}

export const COMPARABLE_BODIES: ComparableBody[] = [
  { id: 'sol', name: 'Sun', category: 'Star', diameterKm: 1_392_700, massEarth: '333,000 M⊕', gravityLabel: '27.9 g', tempLabel: '5,500 °C', distanceLabel: 'Center', tintA: '#FFE8A3', tintB: '#E68A2E' },
  { id: 'mercury', name: 'Mercury', category: 'Planet', diameterKm: 4_879, massEarth: '0.055 M⊕', gravityLabel: '0.38 g', tempLabel: '167 °C', distanceLabel: '58M km', tintA: '#A6A199', tintB: '#5E5B55', axialTiltDeg: 0.03 },
  { id: 'venus', name: 'Venus', category: 'Planet', diameterKm: 12_104, massEarth: '0.815 M⊕', gravityLabel: '0.90 g', tempLabel: '464 °C', distanceLabel: '108M km', tintA: '#E8CC95', tintB: '#A6834D', axialTiltDeg: 177.4 },
  { id: 'earth', name: 'Earth', category: 'Planet', diameterKm: 12_742, massEarth: '1.00 M⊕', gravityLabel: '1.00 g', tempLabel: '15 °C', distanceLabel: '150M km', tintA: '#5596D8', tintB: '#224778', axialTiltDeg: 23.4 },
  { id: 'mars', name: 'Mars', category: 'Planet', diameterKm: 6_779, massEarth: '0.107 M⊕', gravityLabel: '0.38 g', tempLabel: '-65 °C', distanceLabel: '228M km', tintA: '#D17852', tintB: '#7E3921', axialTiltDeg: 25.2 },
  { id: 'jupiter', name: 'Jupiter', category: 'Planet', diameterKm: 139_820, massEarth: '317.8 M⊕', gravityLabel: '2.53 g', tempLabel: '-110 °C', distanceLabel: '778M km', tintA: '#DBB88E', tintB: '#8E6846', axialTiltDeg: 3.1 },
  { id: 'saturn', name: 'Saturn', category: 'Planet', diameterKm: 116_460, massEarth: '95.2 M⊕', gravityLabel: '1.07 g', tempLabel: '-140 °C', distanceLabel: '1.4B km', tintA: '#E6D3A5', tintB: '#9E8759', hasRings: true, ringRatio: 2.3, axialTiltDeg: 26.7 },
  { id: 'uranus', name: 'Uranus', category: 'Planet', diameterKm: 50_724, massEarth: '14.5 M⊕', gravityLabel: '0.89 g', tempLabel: '-195 °C', distanceLabel: '2.9B km', tintA: '#9DE2EB', tintB: '#4E8D9B', hasRings: true, ringRatio: 1.65, axialTiltDeg: 97.8 },
  { id: 'neptune', name: 'Neptune', category: 'Planet', diameterKm: 49_244, massEarth: '17.1 M⊕', gravityLabel: '1.14 g', tempLabel: '-200 °C', distanceLabel: '4.5B km', tintA: '#5E8CF0', tintB: '#264491', axialTiltDeg: 28.3 },
  { id: 'pluto', name: 'Pluto', category: 'Planet', diameterKm: 2_377, massEarth: '0.0022 M⊕', gravityLabel: '0.06 g', tempLabel: '-229 °C', distanceLabel: '5.9B km', tintA: '#D5C0AA', tintB: '#7B6756', axialTiltDeg: 122.5 },
  { id: 'moon', name: 'Moon', category: 'Moon', diameterKm: 3_474, massEarth: '0.0123 M⊕', gravityLabel: '0.17 g', tempLabel: '-20 °C', distanceLabel: '384,400 km', tintA: '#B8B6B0', tintB: '#6E6D68' },
  { id: 'ganymede', name: 'Ganymede', category: 'Moon', diameterKm: 5_268, massEarth: '0.025 M⊕', gravityLabel: '0.15 g', tempLabel: '-163 °C', distanceLabel: 'Jupiter', tintA: '#AFA596', tintB: '#655D52' },
  { id: 'titan', name: 'Titan', category: 'Moon', diameterKm: 5_150, massEarth: '0.0225 M⊕', gravityLabel: '0.14 g', tempLabel: '-179 °C', distanceLabel: 'Saturn', tintA: '#E0AE66', tintB: '#946B34' },
  { id: 'europa', name: 'Europa', category: 'Moon', diameterKm: 3_122, massEarth: '0.008 M⊕', gravityLabel: '0.13 g', tempLabel: '-160 °C', distanceLabel: 'Jupiter', tintA: '#DCD3C5', tintB: '#8E8375' },
  { id: 'io', name: 'Io', category: 'Moon', diameterKm: 3_643, massEarth: '0.015 M⊕', gravityLabel: '0.18 g', tempLabel: '-143 °C', distanceLabel: 'Jupiter', tintA: '#E4CE68', tintB: '#9C7B2C' },
  { id: 'charon', name: 'Charon', category: 'Moon', diameterKm: 1_212, massEarth: '0.00027 M⊕', gravityLabel: '0.03 g', tempLabel: '-220 °C', distanceLabel: 'Pluto', tintA: '#9C9690', tintB: '#5B5550' },
  { id: 'halley', name: 'Halley’s Comet', category: 'Comet', diameterKm: 11, massEarth: '< 10⁻¹⁰ M⊕', gravityLabel: '0.00002 g', tempLabel: '-70 °C', distanceLabel: '88M–5.2B km', tintA: '#8FA6BA', tintB: '#485461' },
  { id: 'iss', name: 'ISS', category: 'Spacecraft', diameterKm: 0.109, massEarth: '420 t', gravityLabel: 'Micro-g', tempLabel: '21 °C (cabin)', distanceLabel: '408 km LEO', tintA: '#D6B06D', tintB: '#6F7B8A' },
  { id: 'jwst', name: 'JWST', category: 'Spacecraft', diameterKm: 0.0212, massEarth: '6.2 t', gravityLabel: 'L2 Halo', tempLabel: '-233 °C', distanceLabel: '1.5M km L2', tintA: '#E5BE70', tintB: '#8C6291' },
  { id: 'voyager-1', name: 'Voyager 1', category: 'Spacecraft', diameterKm: 0.013, massEarth: '0.72 t', gravityLabel: 'Deep Space', tempLabel: '-260 °C', distanceLabel: '24B+ km', tintA: '#E6E2D8', tintB: '#7E8796' },
];

export const COMPARATOR_PRESETS: ReadonlyArray<{ label: string; left: string; right: string }> = [
  { label: 'Earth vs Jupiter', left: 'earth', right: 'jupiter' },
  { label: 'Earth vs Sun', left: 'earth', right: 'sol' },
  { label: 'Moon vs Pluto', left: 'moon', right: 'pluto' },
  { label: 'Saturn vs Earth', left: 'saturn', right: 'earth' },
  { label: 'ISS vs JWST', left: 'iss', right: 'jwst' },
];

export function formatDiameter(km: number): string {
  if (km >= 100) return `${Math.round(km).toLocaleString('en-US')} km`;
  if (km >= 1) return `${km.toFixed(1)} km`;
  return `${Math.round(km * 1000).toLocaleString('en-US')} m`;
}

export function computeScaleComparison(
  left: ComparableBody,
  right: ComparableBody,
  mode: ScaleMode,
): ScaleComparisonResult {
  const safeL = Math.max(1e-6, left.diameterKm);
  const safeR = Math.max(1e-6, right.diameterKm);
  const ratio = safeL / safeR;
  const largerSide = Math.abs(ratio - 1) < 1e-4 ? 'equal' : ratio > 1 ? 'left' : 'right';
  const dominant = Math.max(ratio, 1 / ratio);
  const ratioLabel =
    largerSide === 'equal'
      ? '1.00× equal'
      : dominant >= 1000
        ? `${Math.round(dominant).toLocaleString('en-US')}× larger`
        : dominant >= 10
          ? `${dominant.toFixed(1)}× larger`
          : `${dominant.toFixed(2)}× larger`;

  if (mode === 'linear') {
    const maxD = Math.max(safeL, safeR);
    return {
      ratio,
      ratioLabel,
      leftNorm: Math.max(0.025, safeL / maxD),
      rightNorm: Math.max(0.025, safeR / maxD),
      largerSide,
    };
  }

  const logL = Math.log10(safeL * 100_000 + 1);
  const logR = Math.log10(safeR * 100_000 + 1);
  const maxLog = Math.max(logL, logR, 1);
  return {
    ratio,
    ratioLabel,
    leftNorm: Math.max(0.16, logL / maxLog),
    rightNorm: Math.max(0.16, logR / maxLog),
    largerSide,
  };
}
