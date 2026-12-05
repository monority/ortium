import { Share2, X } from 'lucide-react';
import type { SpectralKey } from '../../data/celestialCatalog';
import type { DeepSkyKind, DeepSkyObject } from '../../data/deepSkyCatalog';
import { Button } from '../../ui/Button';
import { SpectralDot } from '../../ui/SpectralDot';
import { Surface } from '../../ui/Surface';

const DSO_SPECTRAL: Record<DeepSkyKind, SpectralKey> = {
  nebula: 'M',
  cluster: 'O',
  'pulsar-remnant': 'O',
  'planetary-nebula': 'A',
  globular: 'G',
  'black-hole': 'K',
  galaxy: 'G',
};

interface DeepSkyInspectorProps {
  object: DeepSkyObject;
  onShare: () => void;
  onClose: () => void;
}

export function DeepSkyInspector({ object, onShare, onClose }: DeepSkyInspectorProps) {
  return (
    <Surface elevation="raised" className="w-full p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--mr-text-tertiary)]">
            <SpectralDot spectral={DSO_SPECTRAL[object.kind]} />
            <span className="truncate">
              {object.messier} · {object.constellation}
            </span>
          </div>
          <h3 className="mt-1 text-base font-semibold tracking-tight text-[var(--mr-text-primary)]">
            {object.name}
          </h3>
        </div>

        <Button variant="ghost" size="xs" iconOnly onClick={onClose} aria-label="Close inspector">
          <X className="h-3.5 w-3.5" />
        </Button>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-[var(--mr-text-secondary)]">{object.note}</p>

      <dl className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-[var(--mr-border-subtle)] pt-3 font-mono text-[11px] tabular-nums">
        <div>
          <dt className="text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">
            Class
          </dt>
          <dd className="mt-0.5 text-[var(--mr-text-primary)]">{object.classification}</dd>
        </div>
        <div>
          <dt className="text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">
            Magnitude
          </dt>
          <dd className="mt-0.5 text-[var(--mr-text-primary)]">{object.magnitude.toFixed(1)}</dd>
        </div>
        <div>
          <dt className="text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">
            Distance
          </dt>
          <dd className="mt-0.5 text-[var(--mr-text-primary)]">{object.distanceLy}</dd>
        </div>
        <div>
          <dt className="text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">
            Apparent Size
          </dt>
          <dd className="mt-0.5 text-[var(--mr-text-primary)]">{object.apparentSize}</dd>
        </div>
        <div className="col-span-2 border-t border-[var(--mr-border-subtle)] pt-2">
          <dt className="text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">
            Spectral Signature
          </dt>
          <dd className="mt-0.5 text-[var(--mr-text-primary)]">{object.spectrum}</dd>
        </div>
      </dl>

      <div className="mt-3.5 flex items-center justify-end border-t border-[var(--mr-border-subtle)] pt-3">
        <Button variant="outline" size="xs" onClick={onShare}>
          <Share2 className="h-3.5 w-3.5" />
          Copy Link
        </Button>
      </div>
    </Surface>
  );
}
