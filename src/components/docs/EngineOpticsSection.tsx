import { ArrowUpRight } from 'lucide-react';
import { ENGINE_SPECIMENS, SHADER_PIPELINE_DOCS } from '../../data/docsCatalog';
import type { PickedBody } from '../../engine/types';
import { Button } from '../../ui/Button';
import { Callout } from '../../ui/Callout';
import { CodeBlock } from '../../ui/CodeBlock';

interface EngineOpticsSectionProps {
  onFocusBody: (target: PickedBody) => void;
}

const PHOTOMETRY_CODE = `// Real photometric response (src/data/spectralCatalog.ts)
export function computeStarOptics(magnitude: number) {
  const clamped = Math.max(-1.6, Math.min(11.5, magnitude));
  const t = Math.pow(1 - (clamped + 1.6) / 13.1, 2.35);
  return {
    luminance: 0.42 + t * 0.72,
    haloScale: 1.55 + t * 2.45,
    spikeStrength: Math.max(0, (t - 0.32) / 0.68),
  };
}`;

export function EngineOpticsSection({ onFocusBody }: EngineOpticsSectionProps) {
  return (
    <div className="space-y-14">
      <section id="engine-photometry" className="scroll-mt-24">
        <p className="font-mono text-xs text-[var(--mr-accent-solid)]">
          3D Engine · Optical Physics
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[var(--mr-text-primary)]">
          Optics & Rendering Pipeline
        </h1>
        <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-[var(--mr-text-secondary)]">
          Instead of flat emissive spheres, each catalog star computes its radius, photosphere
          convection profile, halo spread, and diffraction spike amplitude directly from real
          apparent visual magnitude and spectral class.
        </p>

        <div className="mt-6">
          <CodeBlock
            title="starOptics.ts"
            language="TypeScript"
            code={PHOTOMETRY_CODE}
          />
        </div>
      </section>

      <section
        id="engine-specimens"
        className="scroll-mt-24 border-t border-[var(--mr-border-subtle)] pt-10"
      >
        <h2 className="text-xl font-semibold tracking-tight text-[var(--mr-text-primary)]">
          Interactive Specimens
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--mr-text-secondary)]">
          Select any astronomical specimen below to exit Docs, switch to the appropriate realm, and
          fly the camera straight to its 3D coordinates.
        </p>

        <div className="mt-5 overflow-hidden rounded-[6px] border border-[var(--mr-border-subtle)] bg-[var(--mr-bg-sunken)]">
          <div className="hidden grid-cols-[1.1fr_1.1fr_1.5fr_auto] gap-4 border-b border-[var(--mr-border-subtle)] bg-[var(--mr-bg-field)] px-4 py-2.5 font-mono text-[11px] text-[var(--mr-text-tertiary)] md:grid">
            <span>Object</span>
            <span>Telemetry</span>
            <span>Optical Signature</span>
            <span className="text-right">Action</span>
          </div>
          <div className="divide-y divide-[var(--mr-border-subtle)]">
            {ENGINE_SPECIMENS.map((item) => (
              <div
                key={`${item.target.kind}:${item.target.id}`}
                className="grid grid-cols-1 items-center gap-2 px-4 py-3 md:grid-cols-[1.1fr_1.1fr_1.5fr_auto] md:gap-4"
              >
                <span className="text-sm font-medium text-[var(--mr-text-primary)]">
                  {item.label}
                </span>
                <span className="font-mono text-xs text-[var(--mr-text-secondary)] tabular-nums">
                  {item.meta}
                </span>
                <span className="text-xs text-[var(--mr-text-tertiary)]">
                  {item.optics}
                </span>
                <div className="md:text-right">
                  <Button variant="outline" size="xs" onClick={() => onFocusBody(item.target)}>
                    Inspect 3D
                    <ArrowUpRight className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="engine-pipeline"
        className="scroll-mt-24 border-t border-[var(--mr-border-subtle)] pt-10"
      >
        <h2 className="text-xl font-semibold tracking-tight text-[var(--mr-text-primary)]">
          Shader Pipeline
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--mr-text-secondary)]">
          Every visual effect executes on the GPU with pre-allocated scratch vectors and zero
          garbage collection inside the frame loop.
        </p>

        <div className="mt-5 overflow-hidden rounded-[6px] border border-[var(--mr-border-subtle)] bg-[var(--mr-bg-sunken)]">
          <div className="divide-y divide-[var(--mr-border-subtle)]">
            {SHADER_PIPELINE_DOCS.map((pass) => (
              <div
                key={pass.layer}
                className="grid grid-cols-1 gap-1.5 px-4 py-3.5 sm:grid-cols-[1.1fr_1.1fr_1.8fr] sm:gap-4"
              >
                <span className="text-sm font-medium text-[var(--mr-text-primary)]">
                  {pass.layer}
                </span>
                <span className="font-mono text-xs text-[var(--mr-accent-solid)]">
                  {pass.technique}
                </span>
                <span className="text-xs leading-relaxed text-[var(--mr-text-secondary)]">
                  {pass.purpose}
                </span>
              </div>
            ))}
          </div>
        </div>

        <Callout title="Adaptive Software WebGL Safeguard" className="mt-6">
          On software renderers (SwiftShader, LLVMpipe), ORTIUM automatically drops pixel ratio to
          1.0, switches to a 30 Hz paced frame loop, disables expensive post-processing passes, and
          pauses rendering completely while Docs is open.
        </Callout>
      </section>
    </div>
  );
}
