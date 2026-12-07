import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { DOCS_SECTION_ORDER, type DocsSectionId } from '../../data/docsCatalog';
import type { OrtiumMode, PickedBody } from '../../engine/types';
import { useDocsI18n } from '../../i18n/useDocsI18n';
import { Button } from '../../ui/Button';
import { DocsNavLink } from '../../ui/DocsNavLink';
import { SegmentedTabs, type TabOption } from '../../ui/SegmentedTabs';
import { DesignSystemSection } from './DesignSystemSection';
import { EngineOpticsSection } from './EngineOpticsSection';
import { OverviewSection } from './OverviewSection';
import { ReferenceSection } from './ReferenceSection';

interface DocsShellProps {
  vaultStarCount: number;
  onEnterMode: (mode: OrtiumMode) => void;
  onFocusBody: (target: PickedBody) => void;
}

export function DocsShell({
  vaultStarCount,
  onEnterMode,
  onFocusBody,
}: DocsShellProps) {
  const { locale, docsCopy, docsCatalog } = useDocsI18n();
  const [section, setSection] = useState<DocsSectionId>('overview');
  const [activeAnchor, setActiveAnchor] = useState<string>('overview-intro');
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const flatItems = useMemo(
    () => docsCatalog.navGroups.flatMap((g) => g.items),
    [docsCatalog.navGroups],
  );
  const mobileSectionTabs = useMemo<TabOption<DocsSectionId>[]>(
    () => flatItems.map((item) => ({ id: item.id, label: item.label })),
    [flatItems],
  );

  const currentMeta = flatItems.find((item) => item.id === section) ?? flatItems[0];
  const currentIndex = DOCS_SECTION_ORDER.indexOf(section);
  const prevId = currentIndex > 0 ? DOCS_SECTION_ORDER[currentIndex - 1] : null;
  const nextId =
    currentIndex < DOCS_SECTION_ORDER.length - 1 ? DOCS_SECTION_ORDER[currentIndex + 1] : null;
  const prevMeta = prevId ? flatItems.find((i) => i.id === prevId) : null;
  const nextMeta = nextId ? flatItems.find((i) => i.id === nextId) : null;

  useEffect(() => {
    setActiveAnchor(currentMeta.anchors[0]?.id ?? '');
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [section, currentMeta.anchors]);

  const jumpToAnchor = (anchorId: string) => {
    setActiveAnchor(anchorId);
    const el = document.getElementById(anchorId);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div
      ref={scrollContainerRef}
      className="h-full w-full overflow-y-auto bg-[var(--mr-bg-canvas)] pt-14"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="sticky top-0 z-20 -mx-4 border-b border-[var(--mr-border-subtle)] bg-[var(--mr-bg-canvas)]/95 px-4 py-2.5 lg:hidden">
          <SegmentedTabs
            options={mobileSectionTabs}
            value={section}
            onChange={setSection}
            ariaLabel={docsCopy.shell.guideTitle}
            variant="segmented"
            className="w-full overflow-x-auto"
          />
        </div>

        <div className="grid grid-cols-1 gap-10 py-10 lg:grid-cols-[224px_minmax(0,1fr)] xl:grid-cols-[224px_minmax(0,1fr)_200px]">
          <aside className="hidden lg:block">
            <div className="sticky top-10 space-y-6">
              {docsCatalog.navGroups.map((group) => (
                <div key={group.group}>
                  <p className="px-2.5 text-[11px] font-medium text-[var(--mr-text-tertiary)]">
                    {group.group}
                  </p>
                  <div className="mt-1.5 space-y-0.5">
                    {group.items.map((item) => (
                      <DocsNavLink
                        key={item.id}
                        active={section === item.id}
                        onClick={() => setSection(item.id)}
                      >
                        {item.label}
                      </DocsNavLink>
                    ))}
                  </div>
                </div>
              ))}

              <div className="border-t border-[var(--mr-border-subtle)] pt-5">
                <p className="px-2.5 font-mono text-[11px] text-[var(--mr-text-tertiary)]">
                  {docsCopy.shell.guideTitle}
                </p>
                <p className="mt-1.5 px-2.5 text-xs leading-relaxed text-[var(--mr-text-secondary)]">
                  {locale === 'fr' ? 'Jetons OLED inspirés de ' : 'Styled after '}
                  <span className="text-[var(--mr-text-primary)]">ui.monority.dev</span>.
                </p>
                <div className="mt-3 px-2.5">
                  <Button variant="outline" size="xs" onClick={() => onEnterMode('observatory')}>
                    {docsCopy.shell.returnViewport}
                  </Button>
                </div>
              </div>
            </div>
          </aside>

          <article className="mx-auto w-full max-w-[760px] pb-16">
            {section === 'overview' && (
              <OverviewSection vaultStarCount={vaultStarCount} onEnterMode={onEnterMode} />
            )}
            {section === 'engine' && <EngineOpticsSection onFocusBody={onFocusBody} />}
            {section === 'design-system' && <DesignSystemSection />}
            {section === 'reference' && <ReferenceSection />}

            <footer className="mt-14 flex items-center justify-between gap-4 border-t border-[var(--mr-border-subtle)] pt-6">
              <div>
                {prevMeta && (
                  <Button variant="ghost" size="sm" onClick={() => setSection(prevMeta.id)}>
                    <ArrowLeft className="h-3.5 w-3.5" />
                    {prevMeta.label}
                  </Button>
                )}
              </div>
              <div>
                {nextMeta && (
                  <Button variant="secondary" size="sm" onClick={() => setSection(nextMeta.id)}>
                    {nextMeta.label}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            </footer>
          </article>

          <aside className="hidden xl:block">
            <div className="sticky top-10">
              <p className="text-[11px] font-medium text-[var(--mr-text-tertiary)]">
                {docsCopy.shell.onThisPage}
              </p>
              <nav aria-label={docsCopy.shell.onThisPage} className="mt-2.5 space-y-0.5">
                {currentMeta.anchors.map((anchor) => (
                  <DocsNavLink
                    key={anchor.id}
                    variant="toc"
                    active={activeAnchor === anchor.id}
                    onClick={() => jumpToAnchor(anchor.id)}
                  >
                    {anchor.label}
                  </DocsNavLink>
                ))}
              </nav>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
