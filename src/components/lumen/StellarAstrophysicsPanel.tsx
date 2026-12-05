import type { ObservatoryStar, SpectralKey } from '../../data/celestialCatalog';

const SPECTRAL_VAR: Record<SpectralKey, string> = {
  O: 'var(--mr-spectral-o)',
  A: 'var(--mr-spectral-a)',
  G: 'var(--mr-spectral-g)',
  K: 'var(--mr-spectral-k)',
  M: 'var(--mr-spectral-m)',
};

const W = 260;
const H = 88;
const PAD_L = 10;
const PAD_R = 10;
const PAD_T = 10;
const PAD_B = 18;

// Inverted log temperature axis: hot 35,000 K (left) -> cool 2,600 K (right)
function mapTempX(tempK: number): number {
  const minLog = Math.log10(2600);
  const maxLog = Math.log10(35000);
  const clamped = Math.max(2600, Math.min(35000, tempK));
  const t = (maxLog - Math.log10(clamped)) / (maxLog - minLog);
  return PAD_L + t * (W - PAD_L - PAD_R);
}

// Log luminosity axis: 1e-4 L_sun (bottom) -> 1e6 L_sun (top)
function mapLumY(lumSolar: number): number {
  const minLog = -4;
  const maxLog = 6;
  const clamped = Math.max(1e-4, Math.min(1e6, lumSolar));
  const t = (Math.log10(clamped) - minLog) / (maxLog - minLog);
  return H - PAD_B - t * (H - PAD_T - PAD_B);
}

function formatSolarMetric(value: number, unit: string): string {
  if (value >= 100000) return `${Math.round(value / 1000)}k ${unit}`;
  if (value >= 1000) return `${(value / 1000).toFixed(1)}k ${unit}`;
  if (value >= 100) return `${Math.round(value)} ${unit}`;
  if (value >= 10) return `${value.toFixed(1)} ${unit}`;
  if (value >= 0.1) return `${value.toFixed(2)} ${unit}`;
  return `${value.toFixed(4)} ${unit}`;
}

// Map star radius to readable SVG circle radius (log-compressed so 0.15 R_sun to 764 R_sun both read clearly)
function mapScaleDiscRadius(radiusSolar: number): number {
  const solR = 5.5;
  if (radiusSolar < 1) {
    return Math.max(2.2, solR * Math.pow(radiusSolar, 0.45));
  }
  return Math.min(18, solR + Math.log10(radiusSolar) * 4.2);
}

interface StellarAstrophysicsPanelProps {
  star: ObservatoryStar;
}

export function StellarAstrophysicsPanel({ star }: StellarAstrophysicsPanelProps) {
  const sx = mapTempX(star.tempKelvin);
  const sy = mapLumY(star.luminositySolar);
  const solX = mapTempX(5778);
  const solY = mapLumY(1);
  const starColor = SPECTRAL_VAR[star.spectralKey];
  const starDiscR = mapScaleDiscRadius(star.radiusSolar);

  return (
    <div className="mt-3.5 space-y-2.5 border-t border-[var(--mr-border-subtle)] pt-3">
      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">
        <span>H–R Diagram</span>
        <span className="tabular-nums text-[var(--mr-text-secondary)]">
          {formatSolarMetric(star.luminositySolar, 'L☉')}
        </span>
      </div>

      <div className="border border-[var(--mr-border-subtle)] bg-[var(--mr-bg-sunken)] p-1.5">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="block h-[88px] w-full"
          role="img"
          aria-label={`Hertzsprung-Russell diagram position for ${star.name}`}
        >
          {/* Subtle evolutionary bands: Supergiants, Giants, Main Sequence */}
          <path
            d={`M ${PAD_L + 10} ${PAD_T + 8} Q 130 ${PAD_T + 6}, ${W - PAD_R - 8} ${PAD_T + 14}`}
            fill="none"
            stroke="var(--mr-border-default)"
            strokeWidth="7"
            strokeLinecap="round"
            opacity="0.22"
          />
          <path
            d={`M 146 38 Q 192 31, ${W - PAD_R - 14} 29`}
            fill="none"
            stroke="var(--mr-border-default)"
            strokeWidth="6"
            strokeLinecap="round"
            opacity="0.20"
          />
          <path
            d={`M ${PAD_L + 8} ${PAD_T + 10} C 82 32, 152 48, ${W - PAD_R - 8} ${H - PAD_B - 4}`}
            fill="none"
            stroke="var(--mr-border-control)"
            strokeWidth="8"
            strokeLinecap="round"
            opacity="0.28"
          />

          {/* Calibration grid hairlines */}
          <line x1={PAD_L} y1={solY} x2={W - PAD_R} y2={solY} stroke="var(--mr-border-subtle)" strokeDasharray="2 3" />
          <line x1={sx} y1={PAD_T} x2={sx} y2={H - PAD_B} stroke={starColor} strokeOpacity="0.32" strokeDasharray="2 2" />
          <line x1={PAD_L} y1={sy} x2={W - PAD_R} y2={sy} stroke={starColor} strokeOpacity="0.32" strokeDasharray="2 2" />

          {/* Sol reference crosshair */}
          <g stroke="var(--mr-accent-solid)" strokeWidth="1" opacity="0.85">
            <line x1={solX - 3.5} y1={solY} x2={solX + 3.5} y2={solY} />
            <line x1={solX} y1={solY - 3.5} x2={solX} y2={solY + 3.5} />
          </g>
          <text
            x={solX + 6}
            y={solY + 3}
            fill="var(--mr-text-tertiary)"
            fontSize="7.5"
            fontFamily="var(--font-mono)"
          >
            Sol
          </text>

          {/* Selected star position */}
          <circle cx={sx} cy={sy} r="6.5" fill={starColor} opacity="0.22" />
          <circle cx={sx} cy={sy} r="3.1" fill={starColor} stroke="var(--mr-bg-canvas)" strokeWidth="1" />

          {/* Spectral class ticks along bottom */}
          {[
            { label: 'O', k: 30000 },
            { label: 'A', k: 10000 },
            { label: 'G', k: 5800 },
            { label: 'K', k: 4200 },
            { label: 'M', k: 3000 },
          ].map((tick) => (
            <text
              key={tick.label}
              x={mapTempX(tick.k)}
              y={H - 4}
              textAnchor="middle"
              fill="var(--mr-text-tertiary)"
              fontSize="7.5"
              fontFamily="var(--font-mono)"
            >
              {tick.label}
            </text>
          ))}
        </svg>
      </div>

      {/* Radius Comparator vs Sol */}
      <div className="flex items-center justify-between gap-3 border border-[var(--mr-border-subtle)] bg-[var(--mr-bg-sunken)] px-2.5 py-2">
        <div className="min-w-0">
          <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">
            Scale vs Sol
          </div>
          <div className="mt-0.5 font-mono text-[11px] tabular-nums text-[var(--mr-text-primary)]">
            {formatSolarMetric(star.radiusSolar, 'R☉')}
            <span className="ml-1.5 text-[10px] text-[var(--mr-text-tertiary)]">/ 1 R☉</span>
          </div>
        </div>

        <svg
          viewBox="0 0 88 40"
          className="h-[40px] w-[88px] shrink-0"
          role="img"
          aria-label={`${star.name} radius compared to Sol`}
        >
          {/* Sol reference disc */}
          <circle cx="16" cy="20" r="5.5" fill="var(--mr-spectral-g)" opacity="0.9" />
          <text x="16" y="36" textAnchor="middle" fill="var(--mr-text-tertiary)" fontSize="7" fontFamily="var(--font-mono)">
            Sol
          </text>

          {/* Selected star proportional log disc */}
          <circle cx="58" cy="20" r={starDiscR} fill={starColor} opacity="0.22" />
          <circle cx="58" cy="20" r={Math.max(2, starDiscR * 0.72)} fill={starColor} />
        </svg>
      </div>
    </div>
  );
}
