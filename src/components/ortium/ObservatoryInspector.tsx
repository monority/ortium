import { Share2, X } from 'lucide-react';
import type { ObservatoryStar, StellarPhenomenon } from '../../data/observatoryCatalog';
import { Button } from '../../ui/Button';
import { SpectralDot } from '../../ui/SpectralDot';
import { Surface } from '../../ui/Surface';
import { StellarAstrophysicsPanel } from './StellarAstrophysicsPanel';

const PHENOMENON_LABEL: Record<StellarPhenomenon, string> = {
  'binary-wd': 'Binary · White Dwarf Companion',
  'binary-gold-blue': 'Binary · K3II + B8V Pair',
  'debris-disk': 'Oblate · Circumstellar Debris Disk',
  'dust-shell': 'Supergiant · Mass-Loss Dust Shell',
  exoplanet: 'Host Star · Exoplanet Proxima b',
};

interface ObservatoryInspectorProps {
  star: ObservatoryStar;
  onShare: () => void;
  onClose: () => void;
}

export function ObservatoryInspector({ star, onShare, onClose }: ObservatoryInspectorProps) {
  return (
    <Surface elevation="raised" className="w-full p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--mr-text-tertiary)]">
            <SpectralDot spectral={star.spectralKey} />
            <span className="truncate">
              {star.constellation} · {star.designation}
            </span>
          </div>
          <h3 className="mt-1 text-base font-semibold tracking-tight text-[var(--mr-text-primary)]">
            {star.name}
          </h3>
          {star.phenomenon && (
            <div className="mt-0.5 font-mono text-[10px] text-[var(--mr-accent-solid)]">
              {PHENOMENON_LABEL[star.phenomenon]}
            </div>
          )}
        </div>

        <Button variant="ghost" size="xs" iconOnly onClick={onClose} aria-label="Close inspector">
          <X className="h-3.5 w-3.5" />
        </Button>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-[var(--mr-text-secondary)]">{star.note}</p>

      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-[var(--mr-border-subtle)] pt-3 font-mono text-[11px] tabular-nums">
        <div>
          <dt className="text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">
            Spectral
          </dt>
          <dd className="mt-0.5 text-[var(--mr-text-primary)]">{star.spectralType}</dd>
        </div>
        <div>
          <dt className="text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">
            Magnitude
          </dt>
          <dd className="mt-0.5 text-[var(--mr-text-primary)]">{star.magnitude}</dd>
        </div>
        <div>
          <dt className="text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">
            Distance
          </dt>
          <dd className="mt-0.5 text-[var(--mr-text-primary)]">{star.distanceLy}</dd>
        </div>
        <div>
          <dt className="text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">
            Surface Temp
          </dt>
          <dd className="mt-0.5 text-[var(--mr-text-primary)]">{star.temperatureK}</dd>
        </div>
      </dl>

      <StellarAstrophysicsPanel star={star} />

      <div className="mt-3 flex items-center justify-end border-t border-[var(--mr-border-subtle)] pt-3">
        <Button variant="outline" size="xs" onClick={onShare}>
          <Share2 className="h-3.5 w-3.5" />
          Copy Link
        </Button>
      </div>
    </Surface>
  );
}
