import { Sparkles } from 'lucide-react';
import { OBSERVATORY_STARS, SOLAR_PLANETS } from '../../data/celestialCatalog';
import type { OrtiumMode, VaultStarDTO } from '../../engine/types';
import { localizePlanet, localizeStar } from '../../i18n/catalogLocalization';
import { useI18n } from '../../i18n/LocaleContext';
import { Button } from '../../ui/Button';
import { Surface } from '../../ui/Surface';

interface WebGLFallbackViewProps {
  mode: OrtiumMode;
  vaultStars: VaultStarDTO[];
  reason: string;
  onResonate: (id: string) => void;
}

export function WebGLFallbackView({
  mode,
  vaultStars,
  reason,
  onResonate,
}: WebGLFallbackViewProps) {
  const { locale, ui, modals } = useI18n();

  return (
    <div className="mx-auto flex h-full max-w-5xl flex-col gap-5 overflow-y-auto px-6 pb-28 pt-20">
      <Surface elevation="sunken" className="p-4">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--mr-accent-solid)]">
          {ui.stage.webglUnavailable}
        </p>
        <p className="mt-1 text-xs text-[var(--mr-text-secondary)]">
          {reason} {ui.stage.webglDescription}
        </p>
      </Surface>

      {mode === 'observatory' && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {OBSERVATORY_STARS.map((raw) => {
            const star = localizeStar(raw, locale);
            return (
              <Surface key={star.id} elevation="surface" className="p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[var(--mr-text-primary)]">{star.name}</h3>
                  <span className="font-mono text-[11px] text-[var(--mr-text-secondary)]">{star.spectralType}</span>
                </div>
                <p className="mt-1 font-mono text-[11px] text-[var(--mr-text-tertiary)]">
                  {star.constellation} · {star.distanceLy} · mag {star.magnitude}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[var(--mr-text-secondary)]">{star.note}</p>
              </Surface>
            );
          })}
        </div>
      )}

      {mode === 'system' && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SOLAR_PLANETS.map((raw) => {
            const planet = localizePlanet(raw, locale);
            return (
              <Surface key={planet.id} elevation="surface" className="p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[var(--mr-text-primary)]">{planet.name}</h3>
                  <span className="font-mono text-[11px] text-[var(--mr-text-secondary)]">{planet.distanceAu}</span>
                </div>
                <p className="mt-1 font-mono text-[11px] text-[var(--mr-text-tertiary)]">
                  {planet.classification} · {planet.surfaceTemp}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[var(--mr-text-secondary)]">{planet.summary}</p>
              </Surface>
            );
          })}
        </div>
      )}

      {mode === 'vault' && (
        <div className="grid gap-3 sm:grid-cols-2">
          {vaultStars.map((star) => (
            <Surface key={star.id} elevation="surface" className="flex flex-col justify-between gap-3 p-4">
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[var(--mr-text-primary)]">{star.title}</h3>
                  <span className="font-mono text-[11px] text-[var(--mr-accent-solid)]">
                    L {Math.round(star.luminosity * 100)}%
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[var(--mr-text-secondary)]">“{star.message}”</p>
              </div>
              <div className="flex items-center justify-between border-t border-[var(--mr-border-subtle)] pt-3">
                <span className="font-mono text-[11px] text-[var(--mr-text-tertiary)]">
                  {locale === 'fr' ? 'Classe' : 'Class'} {star.spectralClass} · {star.visitCount} {modals.inspectors.resonances.toLowerCase()}
                </span>
                <Button size="xs" variant="outline" onClick={() => onResonate(star.id)}>
                  <Sparkles className="h-3.5 w-3.5" />
                  {modals.inspectors.resonate}
                </Button>
              </div>
            </Surface>
          ))}
        </div>
      )}
    </div>
  );
}
