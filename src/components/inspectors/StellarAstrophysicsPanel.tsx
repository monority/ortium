import {
  formatSolarMetric,
  HR_HEIGHT,
  HR_PAD,
  HR_WIDTH,
  mapLumY,
  mapScaleDiscRadius,
  mapTempX,
  SPECTRAL_CSS_VAR,
} from '../../astronomy/stellarMetrics';
import type { ObservatoryStar } from '../../data/celestialCatalog';
import { useI18n } from '../../i18n/LocaleContext';

interface StellarAstrophysicsPanelProps {
  star: ObservatoryStar;
}

export function StellarAstrophysicsPanel({ star }: StellarAstrophysicsPanelProps) {
  const { locale, modals } = useI18n();
  const ins = modals.inspectors;
  const sx = mapTempX(star.tempKelvin);
  const sy = mapLumY(star.luminositySolar);
  const solX = mapTempX(5778);
  const solY = mapLumY(1);
  const starColor = SPECTRAL_CSS_VAR[star.spectralKey];
  const starDiscR = mapScaleDiscRadius(star.radiusSolar);

  return (
    <div className="mt-3.5 space-y-2.5 border-t border-[var(--mr-border-subtle)] pt-3">
      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">
        <span>{ins.hrPosition}</span>
        <span className="tabular-nums text-[var(--mr-text-secondary)]">
          {formatSolarMetric(star.luminositySolar, 'L☉')}
        </span>
      </div>

      <div className="border border-[var(--mr-border-subtle)] bg-[var(--mr-bg-sunken)] p-1.5">
        <svg
          viewBox={`0 0 ${HR_WIDTH} ${HR_HEIGHT}`}
          className="block h-[88px] w-full"
          role="img"
          aria-label={`${ins.hrPosition} · ${star.name}`}
        >
          <path
            d={`M ${HR_PAD.left + 10} ${HR_PAD.top + 8} Q 130 ${HR_PAD.top + 6}, ${HR_WIDTH - HR_PAD.right - 8} ${HR_PAD.top + 14}`}
            fill="none" stroke="var(--mr-border-default)" strokeWidth="7" strokeLinecap="round" opacity="0.22"
          />
          <path
            d={`M 146 38 Q 192 31, ${HR_WIDTH - HR_PAD.right - 14} 29`}
            fill="none" stroke="var(--mr-border-default)" strokeWidth="6" strokeLinecap="round" opacity="0.20"
          />
          <path
            d={`M ${HR_PAD.left + 8} ${HR_PAD.top + 10} C 82 32, 152 48, ${HR_WIDTH - HR_PAD.right - 8} ${HR_HEIGHT - HR_PAD.bottom - 4}`}
            fill="none" stroke="var(--mr-border-control)" strokeWidth="8" strokeLinecap="round" opacity="0.28"
          />

          <line x1={HR_PAD.left} y1={solY} x2={HR_WIDTH - HR_PAD.right} y2={solY} stroke="var(--mr-border-subtle)" strokeDasharray="2 3" />
          <line x1={sx} y1={HR_PAD.top} x2={sx} y2={HR_HEIGHT - HR_PAD.bottom} stroke={starColor} strokeOpacity="0.32" strokeDasharray="2 2" />
          <line x1={HR_PAD.left} y1={sy} x2={HR_WIDTH - HR_PAD.right} y2={sy} stroke={starColor} strokeOpacity="0.32" strokeDasharray="2 2" />

          <g stroke="var(--mr-accent-solid)" strokeWidth="1" opacity="0.85">
            <line x1={solX - 3.5} y1={solY} x2={solX + 3.5} y2={solY} />
            <line x1={solX} y1={solY - 3.5} x2={solX} y2={solY + 3.5} />
          </g>
          <text x={solX + 6} y={solY + 3} fill="var(--mr-text-tertiary)" fontSize="7.5" fontFamily="var(--font-mono)">
            {ins.sol}
          </text>

          <circle cx={sx} cy={sy} r="6.5" fill={starColor} opacity="0.22" />
          <circle cx={sx} cy={sy} r="3.1" fill={starColor} stroke="var(--mr-bg-canvas)" strokeWidth="1" />

          {[
            { label: 'O', k: 30000 },
            { label: 'A', k: 10000 },
            { label: 'G', k: 5800 },
            { label: 'K', k: 4200 },
            { label: 'M', k: 3000 },
          ].map((tick) => (
            <text
              key={tick.label} x={mapTempX(tick.k)} y={HR_HEIGHT - 4} textAnchor="middle"
              fill="var(--mr-text-tertiary)" fontSize="7.5" fontFamily="var(--font-mono)"
            >
              {tick.label}
            </text>
          ))}
        </svg>
      </div>

      <div className="flex items-center justify-between gap-3 border border-[var(--mr-border-subtle)] bg-[var(--mr-bg-sunken)] px-2.5 py-2">
        <div className="min-w-0">
          <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">
            {locale === 'fr' ? `Rayon vs ${ins.sol}` : `Scale vs ${ins.sol}`}
          </div>
          <div className="mt-0.5 font-mono text-[11px] tabular-nums text-[var(--mr-text-primary)]">
            {formatSolarMetric(star.radiusSolar, 'R☉')}
            <span className="ml-1.5 text-[10px] text-[var(--mr-text-tertiary)]">/ 1 R☉</span>
          </div>
        </div>

        <svg viewBox="0 0 88 40" className="h-[40px] w-[88px] shrink-0" role="img" aria-label={`${star.name} / ${ins.sol}`}>
          <circle cx="16" cy="20" r="5.5" fill="var(--mr-spectral-g)" opacity="0.9" />
          <text x="16" y="36" textAnchor="middle" fill="var(--mr-text-tertiary)" fontSize="7" fontFamily="var(--font-mono)">
            {ins.sol}
          </text>
          <circle cx="58" cy="20" r={starDiscR} fill={starColor} opacity="0.22" />
          <circle cx="58" cy="20" r={Math.max(2, starDiscR * 0.72)} fill={starColor} />
        </svg>
      </div>
    </div>
  );
}
