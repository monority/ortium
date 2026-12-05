import { Sparkles } from 'lucide-react';
import type { OrtiumMode } from '../../engine/types';
import { Button } from '../../ui/Button';
import { OrtiumMark } from '../../ui/OrtiumMark';
import { SegmentedTabs, type TabOption } from '../../ui/SegmentedTabs';
import { WordmarkButton } from '../../ui/WordmarkButton';

export type TopNavView = OrtiumMode | 'docs';

const NAV_OPTIONS: TabOption<TopNavView>[] = [
  { id: 'observatory', label: 'Observatory' },
  { id: 'system', label: 'System' },
  { id: 'vault', label: 'Vault' },
  { id: 'docs', label: 'Docs' },
];

interface TopNavBarProps {
  activeView: TopNavView;
  canCreateToday: boolean;
  onChangeView: (view: TopNavView) => void;
  onIgniteClick: () => void;
}

export function TopNavBar({
  activeView,
  canCreateToday,
  onChangeView,
  onIgniteClick,
}: TopNavBarProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-[var(--mr-border-subtle)] bg-[var(--mr-bg-canvas)]/95">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <WordmarkButton onClick={() => onChangeView('observatory')} className="inline-flex items-center gap-2">
          <OrtiumMark className="h-[18px] w-[18px]" />
          <span>ORTIUM</span>
        </WordmarkButton>

        <SegmentedTabs
          options={NAV_OPTIONS}
          value={activeView}
          onChange={onChangeView}
          ariaLabel="ORTIUM primary navigation"
          variant="underline"
          className="overflow-x-auto"
        />

        <div className="shrink-0">
          <Button
            variant={canCreateToday ? 'primary' : 'secondary'}
            size="sm"
            onClick={onIgniteClick}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {canCreateToday ? 'Ignite Star' : 'Today’s Star'}
          </Button>
        </div>
      </div>
    </header>
  );
}
