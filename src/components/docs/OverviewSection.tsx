import { ArrowUpRight } from 'lucide-react';
import { OBSERVATORY_STARS, SOLAR_PLANETS } from '../../data/celestialCatalog';
import { DEEP_SKY_OBJECTS } from '../../data/deepSkyCatalog';
import { REALM_DOCS } from '../../data/docsCatalog';
import type { OrtiumMode } from '../../engine/types';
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
  const stats = [
    { label: 'Catalog Stars', value: String(OBSERVATORY_STARS.length), note: 'Hipparcos J2000' },
    { label: 'Solar Bodies', value: String(SOLAR_PLANETS.length + 1), note: 'Sol + 8 planets' },
    { label: 'Deep-Sky Objects', value: String(DEEP_SKY_OBJECTS.length), note: '3D volumetric' },
    { label: 'Vault Stars', value: String(vaultStarCount), note: 'Live community' },
  ];

  return (
    <div className="space-y-14">
      <section id="overview-intro" className="scroll-mt-24">
        <p className="font-mono text-xs text-[var(--mr-accent-solid)]">
          Introduction · Presentation
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[var(--mr-text-primary)] sm:text-4xl">
          ORTIUM Celestial Observatory
        </h1>
        <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-[var(--mr-text-secondary)]">
          An interactive WebGL observatory built with the architectural discipline of{' '}
          <span className="text-[var(--mr-text-primary)]">Monority UI</span>. No visual noise,
          no decorative HUD chrome — only magnitude-calibrated starlight, photorealistic
          planetary optics, and a shared constellation vault where visitors leave one star per day.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          <Button variant="primary" size="md" onClick={() => onEnterMode('observatory')}>
            Enter 3D Observatory
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Button>
          <Button variant="outline" size="md" onClick={() => onEnterMode('system')}>
            Explore Solar System
          </Button>
          <Button variant="ghost" size="md" onClick={() => onEnterMode('vault')}>
            Open Community Vault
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
          Three Realms
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--mr-text-secondary)]">
          ORTIUM separates deep-sky astronomy, heliocentric orbital mechanics, and social star
          preservation into three dedicated 3D realms sharing one damped camera rig.
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {REALM_DOCS.map((realm) => (
            <Surface key={realm.mode} elevation="surface" className="flex flex-col justify-between p-5">
              <div>
                <p className="font-mono text-[11px] text-[var(--mr-text-tertiary)]">
                  {realm.index}. Realm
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
          Design Tenets
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Callout title="No signal. No loss.">
            Every surface, hairline, and label exists to serve spatial orientation. When the
            camera orbits, React performs zero re-renders and all 3D overlays project directly to
            DOM transforms.
          </Callout>
          <Callout title="Photometric Honesty">
            Stars are differentiated simultaneously by apparent magnitude, blackbody spectral tint,
            surface granulation class, and 4-point optical diffraction spikes — never uniform white
            dots.
          </Callout>
        </div>
      </section>
    </div>
  );
}
