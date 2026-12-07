import { ArrowUpRight } from 'lucide-react';
import { OBSERVATORY_STARS, SOLAR_PLANETS, SPACECRAFT_CATALOG } from '../../data/celestialCatalog';
import { DEEP_SKY_OBJECTS } from '../../data/deepSkyCatalog';
import type { OrtiumMode } from '../../engine/types';
import { useDocsI18n } from '../../i18n/useDocsI18n';
import { Button } from '../../ui/Button';
import { Callout } from '../../ui/Callout';
import { Surface } from '../../ui/Surface';

interface OverviewSectionProps {
  vaultStarCount: number;
  onEnterMode: (mode: OrtiumMode) => void;
}

export function OverviewSection({
  vaultStarCount,
  onEnterMode,
}: OverviewSectionProps) {
  const { docsCopy, docsCatalog } = useDocsI18n();
  const copy = docsCopy.overview;

  const stats = [
    { label: copy.statStars, value: String(OBSERVATORY_STARS.length), note: copy.statStarsNote },
    { label: copy.statSolar, value: String(SOLAR_PLANETS.length + SPACECRAFT_CATALOG.length + 1), note: copy.statSolarNote },
    { label: copy.statDeepSky, value: String(DEEP_SKY_OBJECTS.length), note: copy.statDeepSkyNote },
    { label: copy.statVault, value: String(vaultStarCount), note: copy.statVaultNote },
  ];

  return (
    <div className="space-y-14">
      <section id="overview-intro" className="scroll-mt-24">
        <p className="font-mono text-xs text-[var(--mr-accent-solid)]">{copy.kicker}</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[var(--mr-text-primary)] sm:text-4xl">
          {copy.title}
        </h1>
        <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-[var(--mr-text-secondary)]">
          {copy.introBefore}
          <span className="text-[var(--mr-text-primary)]">Monority UI</span>
          {copy.introAfter}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          <Button variant="primary" size="md" onClick={() => onEnterMode('observatory')}>
            {copy.enterObservatory}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Button>
          <Button variant="outline" size="md" onClick={() => onEnterMode('system')}>
            {copy.exploreSystem}
          </Button>
          <Button variant="ghost" size="md" onClick={() => onEnterMode('vault')}>
            {copy.openVault}
          </Button>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-[6px] border border-[var(--mr-border-subtle)] bg-[var(--mr-border-subtle)] sm:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-[var(--mr-bg-sunken)] p-4">
              <p className="text-xs text-[var(--mr-text-tertiary)]">{stat.label}</p>
              <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-[var(--mr-text-primary)] tabular-nums">
                {stat.value}
              </p>
              <p className="mt-1 font-mono text-[11px] text-[var(--mr-text-secondary)]">
                {stat.note}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section
        id="overview-realms"
        className="scroll-mt-24 border-t border-[var(--mr-border-subtle)] pt-10"
      >
        <h2 className="text-xl font-semibold tracking-tight text-[var(--mr-text-primary)]">
          {copy.realmsHeading}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--mr-text-secondary)]">
          {copy.realmsIntro}
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {docsCatalog.realms.map((realm) => (
            <Surface key={realm.mode} elevation="surface" className="flex flex-col justify-between p-5">
              <div>
                <p className="font-mono text-[11px] text-[var(--mr-text-tertiary)]">
                  {realm.index}. {copy.realmSuffix}
                </p>
                <h3 className="mt-2 text-base font-semibold text-[var(--mr-text-primary)]">
                  {realm.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--mr-text-secondary)]">
                  {realm.summary}
                </p>
                <p className="mt-3 border-t border-[var(--mr-border-subtle)] pt-3 text-xs leading-relaxed text-[var(--mr-text-tertiary)]">
                  {realm.detail}
                </p>
              </div>
              <div className="mt-5">
                <Button variant="secondary" size="sm" onClick={() => onEnterMode(realm.mode)}>
                  {realm.cta}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </Surface>
          ))}
        </div>
      </section>

      <section
        id="overview-principles"
        className="scroll-mt-24 border-t border-[var(--mr-border-subtle)] pt-10"
      >
        <h2 className="text-xl font-semibold tracking-tight text-[var(--mr-text-primary)]">
          {copy.tenetsHeading}
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Callout title={copy.tenet1Title}>{copy.tenet1Body}</Callout>
          <Callout title={copy.tenet2Title}>{copy.tenet2Body}</Callout>
        </div>
      </section>
    </div>
  );
}
