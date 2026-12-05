import { Check, Copy, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { SPECTRAL_CLASSES, type SpectralKey } from '../../data/celestialCatalog';
import { MONORITY_TOKEN_DOCS } from '../../data/docsCatalog';
import { Button, type ButtonSize, type ButtonVariant } from '../../ui/Button';
import { ChoiceTile } from '../../ui/ChoiceTile';
import { CodeBlock } from '../../ui/CodeBlock';
import { SegmentedTabs, type TabOption } from '../../ui/SegmentedTabs';
import { SpectralDot } from '../../ui/SpectralDot';
import { Surface, type SurfaceElevation } from '../../ui/Surface';
import { TokenSwatch } from '../../ui/TokenSwatch';

const VIEW_TABS: TabOption<'preview' | 'code'>[] = [
  { id: 'preview', label: 'Preview' },
  { id: 'code', label: 'Code' },
];

const VARIANTS: ButtonVariant[] = ['primary', 'secondary', 'outline', 'ghost', 'danger'];
const SIZES: ButtonSize[] = ['xs', 'sm', 'md'];
const ELEVATIONS: Array<{ id: SurfaceElevation; note: string }> = [
  { id: 'canvas', note: 'Base OLED void · oklch(0.055)' },
  { id: 'sunken', note: 'Code blocks & inputs · oklch(0.115)' },
  { id: 'surface', note: 'Primary cards · oklch(0.145)' },
  { id: 'raised', note: 'Popovers & modals · oklch(0.185)' },
];

export function DesignSystemSection() {
  const [copiedVar, setCopiedVar] = useState<string | null>(null);
  const [workbenchTab, setWorkbenchTab] = useState<'preview' | 'code'>('preview');
  const [btnVariant, setBtnVariant] = useState<ButtonVariant>('primary');
  const [btnSize, setBtnSize] = useState<ButtonSize>('md');
  const [spectral, setSpectral] = useState<SpectralKey>('G');

  const copyToken = async (variable: string) => {
    try {
      await navigator.clipboard.writeText(`var(${variable})`);
      setCopiedVar(variable);
      window.setTimeout(() => setCopiedVar(null), 1500);
    } catch {
      setCopiedVar(null);
    }
  };

  const selectedProfile = SPECTRAL_CLASSES[spectral];
  const buttonCode = `<Button variant="${btnVariant}" size="${btnSize}">\n  <Sparkles className="h-3.5 w-3.5" />\n  Ignite Star\n</Button>`;

  return (
    <div className="space-y-14">
      <section id="ds-tokens" className="scroll-mt-24">
        <p className="font-mono text-xs text-[var(--mr-accent-solid)]">
          Design System · ui.monority.dev
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[var(--mr-text-primary)]">
          Monority UI Foundation
        </h1>
        <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-[var(--mr-text-secondary)]">
          Built on an OLED OKLCH neutral ramp (hue 255, chroma 0.014), crisp 1px hairlines, subtle
          top specular edge highlights, and disciplined Monority gold accents. Click any token
          below to copy its CSS variable reference.
        </p>

        <div className="mt-6 overflow-hidden rounded-[6px] border border-[var(--mr-border-subtle)] bg-[var(--mr-bg-sunken)]">
          <div className="divide-y divide-[var(--mr-border-subtle)]">
            {MONORITY_TOKEN_DOCS.map((token) => (
              <div
                key={token.variable}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <TokenSwatch token={token.swatch} />
                  <div className="min-w-0">
                    <p className="font-mono text-xs text-[var(--mr-text-primary)]">
                      {token.variable}
                    </p>
                    <p className="text-xs text-[var(--mr-text-tertiary)]">{token.role}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="hidden font-mono text-[11px] text-[var(--mr-text-secondary)] sm:inline">
                    {token.value}
                  </span>
                  <Button variant="ghost" size="xs" onClick={() => copyToken(token.variable)}>
                    {copiedVar === token.variable ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    {copiedVar === token.variable ? 'Copied' : 'Copy'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="ds-surfaces"
        className="scroll-mt-24 border-t border-[var(--mr-border-subtle)] pt-10"
      >
        <h2 className="text-xl font-semibold tracking-tight text-[var(--mr-text-primary)]">
          Surface Elevation
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--mr-text-secondary)]">
          Four calibrated elevation steps separate space without heavy drop shadows or frosted glass
          blur over the WebGL canvas.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {ELEVATIONS.map((item) => (
            <Surface key={item.id} elevation={item.id} className="p-4">
              <p className="font-mono text-xs text-[var(--mr-text-primary)]">
                elevation="{item.id}"
              </p>
              <p className="mt-1.5 text-xs text-[var(--mr-text-secondary)]">{item.note}</p>
            </Surface>
          ))}
        </div>
      </section>

      <section
        id="ds-components"
        className="scroll-mt-24 border-t border-[var(--mr-border-subtle)] pt-10"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-[var(--mr-text-primary)]">
              Component Workbench
            </h2>
            <p className="mt-1 text-sm text-[var(--mr-text-secondary)]">
              Interactive specimen for <span className="font-mono text-xs">Button</span> primitives.
            </p>
          </div>
          <SegmentedTabs
            options={VIEW_TABS} value={workbenchTab} onChange={setWorkbenchTab}
            ariaLabel="Component specimen view" variant="segmented"
          />
        </div>

        <Surface elevation="sunken" className="mt-5 overflow-hidden">
          {workbenchTab === 'preview' ? (
            <div className="flex min-h-[140px] items-center justify-center bg-[var(--mr-bg-canvas)] p-8">
              <Button variant={btnVariant} size={btnSize}>
                <Sparkles className="h-3.5 w-3.5" />
                Ignite Star
              </Button>
            </div>
          ) : (
            <div className="p-4">
              <CodeBlock title="Button.tsx" language="TSX" code={buttonCode} />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--mr-border-subtle)] px-4 py-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 font-mono text-[11px] text-[var(--mr-text-tertiary)]">
                variant
              </span>
              {VARIANTS.map((v) => (
                <Button
                  key={v}
                  variant={btnVariant === v ? 'secondary' : 'ghost'}
                  size="xs"
                  onClick={() => setBtnVariant(v)}
                >
                  {v}
                </Button>
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              <span className="mr-1 font-mono text-[11px] text-[var(--mr-text-tertiary)]">
                size
              </span>
              {SIZES.map((s) => (
                <Button
                  key={s}
                  variant={btnSize === s ? 'secondary' : 'ghost'}
                  size="xs"
                  onClick={() => setBtnSize(s)}
                >
                  {s}
                </Button>
              ))}
            </div>
          </div>
        </Surface>
      </section>

      <section
        id="ds-spectral"
        className="scroll-mt-24 border-t border-[var(--mr-border-subtle)] pt-10"
      >
        <h2 className="text-xl font-semibold tracking-tight text-[var(--mr-text-primary)]">
          Spectral System
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--mr-text-secondary)]">
          Harvard spectral classes unify Vault star creation, photosphere shaders, and UI
          indicators through shared tokens.
        </p>

        <div className="mt-5 grid grid-cols-5 gap-2">
          {(Object.keys(SPECTRAL_CLASSES) as SpectralKey[]).map((key) => (
            <ChoiceTile key={key} selected={spectral === key} onClick={() => setSpectral(key)}>
              <SpectralDot spectral={key} />
              <span className="font-mono text-xs font-medium">{key}</span>
            </ChoiceTile>
          ))}
        </div>

        <Surface elevation="surface" className="mt-4 flex flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <SpectralDot spectral={spectral} />
            <span className="text-sm font-medium text-[var(--mr-text-primary)]">
              {selectedProfile.label}
            </span>
          </div>
          <span className="font-mono text-xs text-[var(--mr-text-secondary)] tabular-nums">
            {selectedProfile.kelvin}
          </span>
        </Surface>
      </section>
    </div>
  );
}
