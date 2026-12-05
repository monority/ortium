import { HALLEY_COMET, OBSERVATORY_STARS, SOL_BODY, SOLAR_MOONS, SOLAR_PLANETS, type SpectralKey } from '../../data/celestialCatalog';
import { DEEP_SKY_OBJECTS, type DeepSkyKind } from '../../data/deepSkyCatalog';
import type { OrtiumMode, PickedBody, VaultStarDTO } from '../../engine/types';
import { ListRow } from '../../ui/ListRow';
import { SpectralDot } from '../../ui/SpectralDot';
import { Surface } from '../../ui/Surface';

interface BodyPickerPopoverProps {
  mode: OrtiumMode;
  selected: PickedBody | null;
  vaultStars: VaultStarDTO[];
  onSelect: (target: PickedBody) => void;
}

const HEADERS: Record<OrtiumMode, string> = {
  observatory: 'Observatory Catalog',
  system: 'Solar System Bodies',
  vault: 'Luminous Vault Stars',
};

const DSO_SPECTRAL: Record<DeepSkyKind, SpectralKey> = {
  nebula: 'M',
  cluster: 'O',
  'pulsar-remnant': 'O',
  'planetary-nebula': 'A',
  globular: 'G',
  'black-hole': 'K',
  galaxy: 'G',
};

export function BodyPickerPopover({
  mode,
  selected,
  vaultStars,
  onSelect,
}: BodyPickerPopoverProps) {
  const sortedVault =
    mode === 'vault'
      ? [...vaultStars].sort((a, b) => b.luminosity - a.luminosity).slice(0, 12)
      : [];

  const anchorStars = OBSERVATORY_STARS.filter((s) => s.featured || s.phenomenon);
  const constellationStars = OBSERVATORY_STARS.filter((s) => !s.featured && !s.phenomenon);

  return (
    <Surface elevation="raised" className="mr-animate-in w-[280px] overflow-hidden">
      <div className="border-b border-[var(--mr-border-subtle)] px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--mr-text-tertiary)]">
        {HEADERS[mode]}
      </div>

      <div className="max-h-[320px] divide-y divide-[var(--mr-border-subtle)] overflow-y-auto">
        {mode === 'observatory' && (
          <>
            {anchorStars.map((star) => {
              const active = selected?.kind === 'observatory-star' && selected.id === star.id;
              return (
                <ListRow
                  key={star.id}
                  data-selected={active ? 'true' : undefined}
                  onClick={() => onSelect({ kind: 'observatory-star', id: star.id })}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <SpectralDot spectral={star.spectralKey} />
                    <span className="truncate text-xs font-medium">{star.name}</span>
                  </span>
                  <span className="shrink-0 font-mono text-[10px] tabular-nums text-[var(--mr-text-tertiary)]">
                    {star.constellation}
                  </span>
                </ListRow>
              );
            })}
            <div className="bg-[var(--mr-bg-sunken)] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--mr-text-tertiary)]">
              Deep Sky · Messier
            </div>
            {DEEP_SKY_OBJECTS.map((dso) => {
              const active = selected?.kind === 'deep-sky' && selected.id === dso.id;
              return (
                <ListRow
                  key={dso.id}
                  data-selected={active ? 'true' : undefined}
                  onClick={() => onSelect({ kind: 'deep-sky', id: dso.id })}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <SpectralDot spectral={DSO_SPECTRAL[dso.kind]} />
                    <span className="truncate text-xs font-medium">{dso.name}</span>
                  </span>
                  <span className="shrink-0 font-mono text-[10px] tabular-nums text-[var(--mr-text-tertiary)]">
                    {dso.messier}
                  </span>
                </ListRow>
              );
            })}
            <div className="bg-[var(--mr-bg-sunken)] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--mr-text-tertiary)]">
              Constellation Stars
            </div>
            {constellationStars.map((star) => {
              const active = selected?.kind === 'observatory-star' && selected.id === star.id;
              return (
                <ListRow
                  key={star.id}
                  data-selected={active ? 'true' : undefined}
                  onClick={() => onSelect({ kind: 'observatory-star', id: star.id })}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <SpectralDot spectral={star.spectralKey} />
                    <span className="truncate text-xs font-medium">{star.name}</span>
                  </span>
                  <span className="shrink-0 font-mono text-[10px] tabular-nums text-[var(--mr-text-tertiary)]">
                    {star.constellation}
                  </span>
                </ListRow>
              );
            })}
          </>
        )}

        {mode === 'system' && (
          <>
            <ListRow
              data-selected={selected?.kind === 'sol' ? 'true' : undefined}
              onClick={() => onSelect({ kind: 'sol', id: 'sol' })}
            >
              <span className="flex items-center gap-2.5">
                <SpectralDot spectral="G" />
                <span className="text-xs font-medium">{SOL_BODY.name}</span>
              </span>
              <span className="font-mono text-[10px] tabular-nums text-[var(--mr-text-tertiary)]">
                0.00 AU
              </span>
            </ListRow>
            {SOLAR_PLANETS.map((planet) => {
              const active = selected?.kind === 'planet' && selected.id === planet.id;
              return (
                <ListRow
                  key={planet.id}
                  data-selected={active ? 'true' : undefined}
                  onClick={() => onSelect({ kind: 'planet', id: planet.id })}
                >
                  <span className="truncate text-xs font-medium">{planet.name}</span>
                  <span className="shrink-0 font-mono text-[10px] tabular-nums text-[var(--mr-text-tertiary)]">
                    {planet.distanceAu}
                  </span>
                </ListRow>
              );
            })}
            <div className="bg-[var(--mr-bg-sunken)] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--mr-text-tertiary)]">
              Comet & Moons
            </div>
            <ListRow
              data-selected={selected?.kind === 'comet' ? 'true' : undefined}
              onClick={() => onSelect({ kind: 'comet', id: 'halley' })}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <SpectralDot spectral="O" />
                <span className="truncate text-xs font-medium">{HALLEY_COMET.name}</span>
              </span>
              <span className="shrink-0 font-mono text-[10px] tabular-nums text-[var(--mr-text-tertiary)]">
                {HALLEY_COMET.orbitalPeriod}
              </span>
            </ListRow>
            {SOLAR_MOONS.map((moon) => {
              const active = selected?.kind === 'moon' && selected.id === moon.id;
              const parent = SOLAR_PLANETS.find((p) => p.id === moon.parent);
              return (
                <ListRow
                  key={moon.id}
                  data-selected={active ? 'true' : undefined}
                  onClick={() => onSelect({ kind: 'moon', id: moon.id })}
                >
                  <span className="truncate text-xs font-medium">{moon.name}</span>
                  <span className="shrink-0 font-mono text-[10px] text-[var(--mr-text-tertiary)]">
                    {parent?.name ?? moon.parent}
                  </span>
                </ListRow>
              );
            })}
          </>
        )}

        {mode === 'vault' &&
          (sortedVault.length > 0 ? (
            sortedVault.map((star) => {
              const active = selected?.kind === 'vault-star' && selected.id === star.id;
              return (
                <ListRow
                  key={star.id}
                  data-selected={active ? 'true' : undefined}
                  onClick={() => onSelect({ kind: 'vault-star', id: star.id })}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <SpectralDot spectral={star.spectralClass} />
                    <span className="truncate text-xs font-medium">{star.title}</span>
                  </span>
                  <span className="shrink-0 font-mono text-[10px] tabular-nums text-[var(--mr-text-tertiary)]">
                    {Math.round(star.luminosity * 100)}%
                  </span>
                </ListRow>
              );
            })
          ) : (
            <div className="px-3 py-4 text-xs text-[var(--mr-text-tertiary)]">
              No stars in the vault yet.
            </div>
          ))}
      </div>
    </Surface>
  );
}
