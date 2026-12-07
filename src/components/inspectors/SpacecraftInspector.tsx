import { ArrowLeft, Scale, Share2, X } from 'lucide-react';
import type { SpacecraftSpec } from '../../data/celestialCatalog';
import type { PickedBody } from '../../engine/types';
import { localizeSpacecraft } from '../../i18n/catalogLocalization';
import { useI18n } from '../../i18n/LocaleContext';
import { Button } from '../../ui/Button';
import { Surface } from '../../ui/Surface';

interface SpacecraftInspectorProps {
  spacecraft: SpacecraftSpec;
  onSelectTarget: (target: PickedBody) => void;
  onCompare: (bodyId: string) => void;
  onShare: () => void;
  onClose: () => void;
}

export function SpacecraftInspector({
  spacecraft: rawCraft,
  onSelectTarget,
  onCompare,
  onShare,
  onClose,
}: SpacecraftInspectorProps) {
  const { locale, modals } = useI18n();
  const ins = modals.inspectors;
  const spacecraft = localizeSpacecraft(rawCraft, locale);

  return (
    <Surface elevation="raised" className="w-full p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--mr-text-tertiary)]">
            {spacecraft.classification} · {spacecraft.launchYear}
          </div>
          <h3 className="mt-1 text-base font-semibold tracking-tight text-[var(--mr-text-primary)]">
            {spacecraft.designation}
          </h3>
        </div>
        <Button variant="ghost" size="xs" iconOnly onClick={onClose} aria-label={ins.closeAria}>
          <X className="h-3.5 w-3.5" />
        </Button>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-[var(--mr-text-secondary)]">
        {spacecraft.summary}
      </p>

      <dl className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-[var(--mr-border-subtle)] pt-3 font-mono text-[11px] tabular-nums">
        <div>
          <dt className="text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">{ins.orbit}</dt>
          <dd className="mt-0.5 text-[var(--mr-text-primary)]">{spacecraft.orbitLabel}</dd>
        </div>
        <div>
          <dt className="text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">{ins.velocity}</dt>
          <dd className="mt-0.5 text-[var(--mr-text-primary)]">{spacecraft.velocityLabel}</dd>
        </div>
        <div>
          <dt className="text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">{ins.span}</dt>
          <dd className="mt-0.5 text-[var(--mr-text-primary)]">{spacecraft.spanMeters}</dd>
        </div>
        <div>
          <dt className="text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">
            {locale === 'fr' ? 'Agence' : 'Agency'}
          </dt>
          <dd className="mt-0.5 truncate text-[var(--mr-text-primary)]">{spacecraft.agency}</dd>
        </div>
      </dl>

      <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[var(--mr-border-subtle)] pt-3">
        {spacecraft.parentPlanet ? (
          <Button
            variant="ghost"
            size="xs"
            onClick={() => onSelectTarget({ kind: 'planet', id: spacecraft.parentPlanet! })}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {ins.earth}
          </Button>
        ) : (
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">
            {spacecraft.distanceLabel}
          </span>
        )}
        <div className="flex items-center gap-1.5">
          <Button variant="ghost" size="xs" onClick={() => onCompare(spacecraft.id)}>
            <Scale className="h-3.5 w-3.5" />
            {ins.compare}
          </Button>
          <Button variant="outline" size="xs" onClick={onShare}>
            <Share2 className="h-3.5 w-3.5" />
            {ins.link}
          </Button>
        </div>
      </div>
    </Surface>
  );
}
