import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { HALLEY_COMET, OBSERVATORY_STARS, SOL_BODY, SOLAR_MOONS, SOLAR_PLANETS, SPACECRAFT_CATALOG } from '../../data/celestialCatalog';
import { DEEP_SKY_OBJECTS } from '../../data/deepSkyCatalog';
import type { PickedBody, VaultStarDTO } from '../../engine/types';
import { Dialog } from '../../ui/Dialog';
import { Input } from '../../ui/Input';
import { ListRow } from '../../ui/ListRow';

interface SearchEntry {
  key: string;
  title: string;
  meta: string;
  section: 'Observatory' | 'Solar System' | 'Secret Vault';
  target: PickedBody;
}

interface CoordinateSearchModalProps {
  open: boolean;
  vaultStars: VaultStarDTO[];
  onClose: () => void;
  onSelect: (target: PickedBody) => void;
}

export function CoordinateSearchModal({
  open,
  vaultStars,
  onClose,
  onSelect,
}: CoordinateSearchModalProps) {
  const [query, setQuery] = useState('');

  const allEntries = useMemo<SearchEntry[]>(() => {
    const obs: SearchEntry[] = [
      ...OBSERVATORY_STARS.map((s) => ({
        key: `obs:${s.id}`,
        title: s.name,
        meta: `${s.constellation} · ${s.spectralType} · ${s.distanceLy}`,
        section: 'Observatory' as const,
        target: { kind: 'observatory-star' as const, id: s.id },
      })),
      ...DEEP_SKY_OBJECTS.map((dso) => ({
        key: `dso:${dso.id}`,
        title: `${dso.messier} · ${dso.name}`,
        meta: `${dso.classification} · ${dso.constellation} · ${dso.distanceLy}`,
        section: 'Observatory' as const,
        target: { kind: 'deep-sky' as const, id: dso.id },
      })),
    ];

    const sys: SearchEntry[] = [
      {
        key: 'sys:sol',
        title: SOL_BODY.name,
        meta: SOL_BODY.classification,
        section: 'Solar System',
        target: { kind: 'sol', id: 'sol' },
      },
      ...SOLAR_PLANETS.map((p) => ({
        key: `sys:${p.id}`,
        title: p.name,
        meta: `${p.classification} · ${p.distanceAu}`,
        section: 'Solar System' as const,
        target: { kind: 'planet' as const, id: p.id },
      })),
      {
        key: 'sys:halley',
        title: HALLEY_COMET.name,
        meta: `${HALLEY_COMET.classification} · ${HALLEY_COMET.orbitalPeriod}`,
        section: 'Solar System',
        target: { kind: 'comet', id: 'halley' },
      },
      ...SPACECRAFT_CATALOG.map((c) => ({
        key: `craft:${c.id}`,
        title: `${c.name} · ${c.designation}`,
        meta: `${c.classification} · ${c.orbitLabel}`,
        section: 'Solar System' as const,
        target: { kind: 'spacecraft' as const, id: c.id },
      })),
      ...SOLAR_MOONS.map((m) => ({
        key: `moon:${m.id}`,
        title: m.name,
        meta: `${m.classification} · ${m.orbitalPeriod}`,
        section: 'Solar System' as const,
        target: { kind: 'moon' as const, id: m.id },
      })),
    ];

    const vault: SearchEntry[] = vaultStars.map((v) => ({
      key: `vault:${v.id}`,
      title: v.title,
      meta: `Class ${v.spectralClass} · L ${Math.round(v.luminosity * 100)}%`,
      section: 'Secret Vault',
      target: { kind: 'vault-star', id: v.id },
    }));

    return [...obs, ...sys, ...vault];
  }, [vaultStars]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allEntries.slice(0, 14);
    return allEntries
      .filter(
        (entry) =>
          entry.title.toLowerCase().includes(q) ||
          entry.meta.toLowerCase().includes(q) ||
          entry.section.toLowerCase().includes(q),
      )
      .slice(0, 18);
  }, [allEntries, query]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Coordinate Search"
      subtitle="Jump directly to any Observatory star, Solar System planet, or Vault secret."
    >
      <div className="space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--mr-text-tertiary)]" />
          <Input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Sirius, JWST, ISS, Voyager 1, M31, Titan, Halley, or a Vault title..."
            className="pl-8"
          />
        </div>

        <div className="divide-y divide-[var(--mr-border-subtle)] border border-[var(--mr-border-subtle)] bg-[var(--mr-bg-sunken)]">
          {filtered.length === 0 ? (
            <p className="px-3 py-6 text-center text-xs text-[var(--mr-text-tertiary)]">
              No matching coordinates found.
            </p>
          ) : (
            filtered.map((entry) => (
              <ListRow
                key={entry.key}
                onClick={() => {
                  onSelect(entry.target);
                  setQuery('');
                  onClose();
                }}
              >
                <div className="min-w-0">
                  <div className="truncate text-xs font-medium text-[var(--mr-text-primary)]">
                    {entry.title}
                  </div>
                  <div className="truncate font-mono text-[11px] text-[var(--mr-text-tertiary)]">
                    {entry.meta}
                  </div>
                </div>
                <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-secondary)]">
                  {entry.section}
                </span>
              </ListRow>
            ))
          )}
        </div>
      </div>
    </Dialog>
  );
}
