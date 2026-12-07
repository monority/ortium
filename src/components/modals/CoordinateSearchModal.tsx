import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { PickedBody, VaultStarDTO } from '../../engine/types';
import { useI18n } from '../../i18n/LocaleContext';
import { Dialog } from '../../ui/Dialog';
import { Input } from '../../ui/Input';
import { ListRow } from '../../ui/ListRow';
import { buildSearchIndex, filterSearchEntries } from '../../utils/searchIndex';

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
  const { locale, modals, ui } = useI18n();
  const sCopy = modals.search;
  const [query, setQuery] = useState('');

  const allEntries = useMemo(
    () =>
      buildSearchIndex(vaultStars, locale, {
        observatory: ui.nav.observatory,
        system: ui.dock.targetSystem,
        vault: ui.nav.vault,
      }),
    [vaultStars, locale, ui.nav.observatory, ui.dock.targetSystem, ui.nav.vault],
  );

  const filtered = useMemo(() => filterSearchEntries(allEntries, query), [allEntries, query]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={sCopy.title}
      subtitle={sCopy.subtitle}
      closeLabel={modals.inspectors.closeAria}
    >
      <div className="space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--mr-text-tertiary)]" />
          <Input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={sCopy.placeholder}
            className="pl-8"
          />
        </div>

        <div className="divide-y divide-[var(--mr-border-subtle)] border border-[var(--mr-border-subtle)] bg-[var(--mr-bg-sunken)]">
          {filtered.length === 0 ? (
            <p className="px-3 py-6 text-center text-xs text-[var(--mr-text-tertiary)]">
              {sCopy.empty}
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
