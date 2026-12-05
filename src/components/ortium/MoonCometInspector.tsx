import { ArrowLeft, Scale, Share2, X } from 'lucide-react';
import {
  SOLAR_PLANETS,
  type CometSpec,
  type MoonSpec,
} from '../../data/celestialCatalog';
import type { PickedBody } from '../../engine/types';
import { Button } from '../../ui/Button';
import { Surface } from '../../ui/Surface';

interface MoonCometInspectorProps {
  moon?: MoonSpec;
  comet?: CometSpec;
  onSelectTarget: (target: PickedBody) => void;
  onCompare: (bodyId: string) => void;
  onShare: () => void;
  onClose: () => void;
}

export function MoonCometInspector({
  moon,
  comet,
  onSelectTarget,
  onCompare,
  onShare,
  onClose,
}: MoonCometInspectorProps) {
  const item = moon ?? comet;
  if (!item) return null;

  const parentPlanet = moon
    ? SOLAR_PLANETS.find((p) => p.id === moon.parent) ?? null
    : null;

  return (
    <Surface elevation="raised" className="w-full p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--mr-text-tertiary)]">
            {item.classification}
          </div>
          <h3 className="mt-1 text-base font-semibold tracking-tight text-[var(--mr-text-primary)]">
            {item.name}
          </h3>
        </div>

        <Button variant="ghost" size="xs" iconOnly onClick={onClose} aria-label="Close inspector">
          <X className="h-3.5 w-3.5" />
        </Button>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-[var(--mr-text-secondary)]">
        {item.summary}
      </p>

      <dl className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-[var(--mr-border-subtle)] pt-3 font-mono text-[11px] tabular-nums">
        {moon ? (
          <>
            <div>
              <dt className="text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">
                Orbital Period
              </dt>
              <dd className="mt-0.5 text-[var(--mr-text-primary)]">{moon.orbitalPeriod}</dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">
                Diameter
              </dt>
              <dd className="mt-0.5 text-[var(--mr-text-primary)]">{moon.diameterKm}</dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">
                Temperature
              </dt>
              <dd className="mt-0.5 text-[var(--mr-text-primary)]">{moon.surfaceTemp}</dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">
                Primary Body
              </dt>
              <dd className="mt-0.5 text-[var(--mr-text-primary)]">
                {parentPlanet?.name ?? moon.parent}
              </dd>
            </div>
          </>
        ) : comet ? (
          <>
            <div>
              <dt className="text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">
                Orbital Period
              </dt>
              <dd className="mt-0.5 text-[var(--mr-text-primary)]">{comet.orbitalPeriod}</dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">
                Nucleus Size
              </dt>
              <dd className="mt-0.5 text-[var(--mr-text-primary)]">{comet.nucleusKm}</dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">
                Perihelion
              </dt>
              <dd className="mt-0.5 text-[var(--mr-text-primary)]">{comet.perihelionAu}</dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">
                Aphelion
              </dt>
              <dd className="mt-0.5 text-[var(--mr-text-primary)]">{comet.aphelionAu}</dd>
            </div>
          </>
        ) : null}
      </dl>

      <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[var(--mr-border-subtle)] pt-3">
        {parentPlanet ? (
          <Button
            variant="ghost"
            size="xs"
            onClick={() => onSelectTarget({ kind: 'planet', id: parentPlanet.id })}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {parentPlanet.name}
          </Button>
        ) : (
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">
            {comet?.designation}
          </span>
        )}
        <div className="flex items-center gap-1.5">
          <Button variant="ghost" size="xs" onClick={() => onCompare(moon ? moon.id : 'halley')}>
            <Scale className="h-3.5 w-3.5" />
            Compare
          </Button>
          <Button variant="outline" size="xs" onClick={onShare}>
            <Share2 className="h-3.5 w-3.5" />
            Link
          </Button>
        </div>
      </div>
    </Surface>
  );
}
