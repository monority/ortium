import { HALLEY_COMET, OBSERVATORY_STARS, SOL_BODY, SOLAR_MOONS, SOLAR_PLANETS, SPACECRAFT_CATALOG, type SpectralKey } from '../../data/celestialCatalog';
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

function PickerSection({ title }: { title: string }) {
  return (
    <div className="bg-[var(--mr-bg-sunken)] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--mr-text-tertiary)]">
      {title}
    </div>
  );
}

function PickerRow({
  label,
  meta,
  spectral,
  active,
  onClick,
}: {
  label: string;
  meta: string;
  spectral?: SpectralKey;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <ListRow data-selected={active ? 'true' : undefined} onClick={onClick}>
      <span className="flex min-w-0 items-center gap-2.5">
        {spectral && <SpectralDot spectral={spectral} />}
        <span className="truncate text-xs font-medium">{label}</span>
      </span>
      <span className="shrink-0 font-mono text-[10px] tabular-nums text-[var(--mr-text-tertiary)]">
        {meta}
      </span>
    </ListRow>
  );
}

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
            {anchorStars.map((star) => (
              <PickerRow
                key={star.id}
                label={star.name}
                meta={star.constellation}
                spectral={star.spectralKey}
                active={selected?.kind === 'observatory-star' && selected.id === star.id}
                onClick={() => onSelect({ kind: 'observatory-star', id: star.id })}
              />
            ))}
            <PickerSection title="Deep Sky · Messier" />
            {DEEP_SKY_OBJECTS.map((dso) => (
              <PickerRow
                key={dso.id}
                label={dso.name}
                meta={dso.messier}
                spectral={DSO_SPECTRAL[dso.kind]}
                active={selected?.kind === 'deep-sky' && selected.id === dso.id}
                onClick={() => onSelect({ kind: 'deep-sky', id: dso.id })}
              />
            ))}
            <PickerSection title="Constellation Stars" />
            {constellationStars.map((star) => (
              <PickerRow
                key={star.id}
                label={star.name}
                meta={star.constellation}
                spectral={star.spectralKey}
                active={selected?.kind === 'observatory-star' && selected.id === star.id}
                onClick={() => onSelect({ kind: 'observatory-star', id: star.id })}
              />
            ))}
          </>
        )}

        {mode === 'system' && (
          <>
            <PickerRow
              label={SOL_BODY.name}
              meta="0.00 AU"
              spectral="G"
              active={selected?.kind === 'sol'}
              onClick={() => onSelect({ kind: 'sol', id: 'sol' })}
            />
            {SOLAR_PLANETS.map((planet) => (
              <PickerRow
                key={planet.id}
                label={planet.name}
                meta={planet.distanceAu}
                active={selected?.kind === 'planet' && selected.id === planet.id}
                onClick={() => onSelect({ kind: 'planet', id: planet.id })}
              />
            ))}
            <PickerSection title="Spacecraft" />
            {SPACECRAFT_CATALOG.map((craft) => (
              <PickerRow
                key={craft.id}
                label={craft.name}
                meta={craft.launchYear}
                spectral="K"
                active={selected?.kind === 'spacecraft' && selected.id === craft.id}
                onClick={() => onSelect({ kind: 'spacecraft', id: craft.id })}
              />
            ))}
            <PickerSection title="Comet & Moons" />
            <PickerRow
              label={HALLEY_COMET.name}
              meta={HALLEY_COMET.orbitalPeriod}
              spectral="O"
              active={selected?.kind === 'comet'}
              onClick={() => onSelect({ kind: 'comet', id: 'halley' })}
            />
            {SOLAR_MOONS.map((moon) => {
              const parent = SOLAR_PLANETS.find((p) => p.id === moon.parent);
              return (
                <PickerRow
                  key={moon.id}
                  label={moon.name}
                  meta={parent?.name ?? moon.parent}
                  active={selected?.kind === 'moon' && selected.id === moon.id}
                  onClick={() => onSelect({ kind: 'moon', id: moon.id })}
                />
              );
            })}
          </>
        )}

        {mode === 'vault' &&
          (sortedVault.length > 0 ? (
            sortedVault.map((star) => (
              <PickerRow
                key={star.id}
                label={star.title}
                meta={`${Math.round(star.luminosity * 100)}%`}
                spectral={star.spectralClass}
                active={selected?.kind === 'vault-star' && selected.id === star.id}
                onClick={() => onSelect({ kind: 'vault-star', id: star.id })}
              />
            ))
          ) : (
            <div className="px-3 py-4 text-xs text-[var(--mr-text-tertiary)]">
              No stars in the vault yet.
            </div>
          ))}
      </div>
    </Surface>
  );
}
