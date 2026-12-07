import { Scale, Share2, X } from 'lucide-react';
import { getMoonsForPlanet, SOL_BODY, type PlanetSpec } from '../../data/celestialCatalog';
import type { PickedBody } from '../../engine/types';
import { localizeMoon, localizePlanet, localizeSol } from '../../i18n/catalogLocalization';
import { useI18n } from '../../i18n/LocaleContext';
import { Button } from '../../ui/Button';
import { Surface } from '../../ui/Surface';

interface SolarInspectorProps {
  planet: PlanetSpec | null;
  onSelectTarget: (target: PickedBody) => void;
  onCompare: (bodyId: string) => void;
  onShare: () => void;
  onClose: () => void;
}

export function SolarInspector({ planet: rawPlanet, onSelectTarget, onCompare, onShare, onClose }: SolarInspectorProps) {
  const { locale, modals } = useI18n();
  const ins = modals.inspectors;
  const planet = rawPlanet ? localizePlanet(rawPlanet, locale) : null;
  const sol = localizeSol(SOL_BODY, locale);
  const moons = rawPlanet ? getMoonsForPlanet(rawPlanet.id).map((m) => localizeMoon(m, locale)) : [];

  return (
    <Surface elevation="raised" className="w-full p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--mr-text-tertiary)]">
            {planet ? planet.classification : sol.classification}
          </div>
          <h3 className="mt-1 text-base font-semibold tracking-tight text-[var(--mr-text-primary)]">
            {planet ? planet.name : sol.name}
          </h3>
        </div>

        <Button variant="ghost" size="xs" iconOnly onClick={onClose} aria-label={ins.closeAria}>
          <X className="h-3.5 w-3.5" />
        </Button>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-[var(--mr-text-secondary)]">
        {planet ? planet.summary : sol.summary}
      </p>

      <dl className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-[var(--mr-border-subtle)] pt-3 font-mono text-[11px] tabular-nums">
        <div>
          <dt className="text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">{ins.distance}</dt>
          <dd className="mt-0.5 text-[var(--mr-text-primary)]">{planet ? planet.distanceAu : sol.distanceAu}</dd>
        </div>
        <div>
          <dt className="text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">{ins.temp}</dt>
          <dd className="mt-0.5 text-[var(--mr-text-primary)]">{planet ? planet.surfaceTemp : sol.surfaceTemp}</dd>
        </div>
        {planet && (
          <>
            <div>
              <dt className="text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">{ins.day}</dt>
              <dd className="mt-0.5 text-[var(--mr-text-primary)]">{planet.dayLength}</dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">
                {ins.moons}
              </dt>
              <dd className="mt-0.5 text-[var(--mr-text-primary)]">
                {planet.moons > 0 ? planet.moons : ins.none}
              </dd>
            </div>
          </>
        )}
      </dl>

      {moons.length > 0 && (
        <div className="mt-3 border-t border-[var(--mr-border-subtle)] pt-2.5">
          <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">{ins.moons}</div>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {moons.map((m) => (
              <Button key={m.id} variant="ghost" size="xs" onClick={() => onSelectTarget({ kind: 'moon', id: m.id })}>
                {m.name}
              </Button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[var(--mr-border-subtle)] pt-3">
        <Button variant="ghost" size="xs" onClick={() => onCompare(planet ? planet.id : 'sol')}>
          <Scale className="h-3.5 w-3.5" />
          {ins.compare}
        </Button>
        <Button variant="outline" size="xs" onClick={onShare}>
          <Share2 className="h-3.5 w-3.5" />
          {ins.link}
        </Button>
      </div>
    </Surface>
  );
}
