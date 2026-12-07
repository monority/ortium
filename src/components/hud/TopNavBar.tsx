import { Sparkles } from 'lucide-react';
import { useMemo } from 'react';
import type { OrtiumMode } from '../../engine/types';
import { useI18n } from '../../i18n/LocaleContext';
import type { Locale } from '../../i18n/types';
import { Button } from '../../ui/Button';
import { OrtiumMark } from '../../ui/OrtiumMark';
import { SegmentedTabs, type TabOption } from '../../ui/SegmentedTabs';
import { WordmarkButton } from '../../ui/WordmarkButton';

export type TopNavView = OrtiumMode | 'docs';

const LOCALE_OPTIONS: TabOption<Locale>[] = [
  { id: 'fr', label: 'FR' },
  { id: 'en', label: 'EN' },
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
  const { locale, setLocale, ui } = useI18n();

  const navOptions = useMemo<TabOption<TopNavView>[]>(
    () => [
      { id: 'observatory', label: ui.nav.observatory },
      { id: 'system', label: ui.nav.system },
      { id: 'vault', label: ui.nav.vault },
      { id: 'docs', label: ui.nav.docs },
    ],
    [ui.nav],
  );

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-[var(--mr-border-subtle)] bg-[var(--mr-bg-canvas)]/95">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <WordmarkButton onClick={() => onChangeView('observatory')} className="inline-flex items-center gap-2">
          <OrtiumMark className="h-[18px] w-[18px]" />
          <span>ORTIUM</span>
        </WordmarkButton>

        <SegmentedTabs
          options={navOptions}
          value={activeView}
          onChange={onChangeView}
          ariaLabel={ui.nav.navAria}
          variant="underline"
          className="min-w-0 overflow-x-auto"
        />

        <div className="flex shrink-0 items-center gap-2">
          <SegmentedTabs
            options={LOCALE_OPTIONS}
            value={locale}
            onChange={setLocale}
            ariaLabel={ui.nav.localeAria}
            variant="segmented"
          />
          <Button
            variant={canCreateToday ? 'primary' : 'secondary'}
            size="sm"
            onClick={onIgniteClick}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">
              {canCreateToday ? ui.nav.igniteStar : ui.nav.todaysStar}
            </span>
          </Button>
        </div>
      </div>
    </header>
  );
}
