import { Share2, X } from 'lucide-react';
import { getMoonsForPlanet, SOL_BODY, type PlanetSpec } from '../../data/celestialCatalog';
import type { PickedBody } from '../../engine/types';
import { Button } from '../../ui/Button';
import { Surface } from '../../ui/Surface';

interface SolarInspectorProps {
  planet: PlanetSpec | null;
  onSelectTarget: (target: PickedBody) => void;
  onShare: () => void;
  onClose: () => void;
}

export function SolarInspector({ planet, onSelectTarget, onShare, onClose }: SolarInspectorProps) {
  const moons = planet ? getMoonsForPlanet(planet.id) : [];

  return (
    <Surface elevation="raised" className="w-full p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--mr-text-tertiary)]">
            {planet ? planet.classification : SOL_BODY.classification}
          </div>
          <h3 className="mt-1 text-base font-semibold tracking-tight text-[var(--mr-text-primary)]">
            {planet ? planet.name : SOL_BODY.name}
          </h3>
        </div>

        <Button variant="ghost" size="xs" iconOnly onClick={onClose} aria-label="Close inspector">
          <X className="h-3.5 w-3.5" />
        </Button>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-[var(--mr-text-secondary)]">
        {planet ? planet.summary : SOL_BODY.summary}
      </p>

      <dl className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-[var(--mr-border-subtle)] pt-3 font-mono text-[11px] tabular-nums">
        <div>
          <dt className="text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">
            Heliocentric
          </dt>
          <dd className="mt-0.5 text-[var(--mr-text-primary)]">
            {planet ? planet.distanceAu : SOL_BODY.distanceAu}
          </dd>
        </div>
        <div>
          <dt className="text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">
            Temperature
          </dt>
          <dd className="mt-0.5 text-[var(--mr-text-primary)]">
            {planet ? planet.surfaceTemp : SOL_BODY.surfaceTemp}
          </dd>
        </div>
        {planet && (
          <>
            <div>
              <dt className="text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">
                Solar Day
              </dt>
              <dd className="mt-0.5 text-[var(--mr-text-primary)]">{planet.dayLength}</dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">
                Axial Tilt · Moons
              </dt>
              <dd className="mt-0.5 text-[var(--mr-text-primary)]">
                {planet.axialTiltDeg}° · {planet.moons}
              </dd>
            </div>
          </>
        )}
      </dl>

      {moons.length > 0 && (
        <div className="mt-3 border-t border-[var(--mr-border-subtle)] pt-2.5">
          <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">
            Orbital Moons
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {moons.map((m) => (
              <Button
                key={m.id}
                variant="ghost"
                size="xs"
                onClick={() => onSelectTarget({ kind: 'moon', id: m.id })}
              >
                {m.name}
              </Button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-3.5 flex items-center justify-end border-t border-[var(--mr-border-subtle)] pt-3">
        <Button variant="outline" size="xs" onClick={onShare}>
          <Share2 className="h-3.5 w-3.5" />
          Copy Link
        </Button>
      </div>
    </Surface>
  );
}
