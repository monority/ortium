import { SHORTCUT_DOCS, VAULT_API_DOCS } from '../../data/docsCatalog';
import { CodeBlock } from '../../ui/CodeBlock';
import { Kbd } from '../../ui/Kbd';
import { Surface } from '../../ui/Surface';

const IGNITE_EXAMPLE = `POST /api/vault/stars
Content-Type: application/json

{
  "title": "For Vega, North of Silence",
  "message": "May this coordinate remain clear through every winter.",
  "spectralClass": "A"
}`;

const ARCHITECTURE_LAYERS = [
  {
    layer: 'src/engine/*',
    role: 'Pure Three.js runtime — SceneRig, CameraController, CinemaPipeline, GLSL shaders, DOM LabelProjector.',
  },
  {
    layer: 'src/data/*',
    role: 'Decoupled astronomical catalogs — spectral, observatory, solar, deep-sky, and docs specifications.',
  },
  {
    layer: 'src/ui/*',
    role: 'Authentic Monority UI primitives — Button, Surface, Dialog, SegmentedTabs, CodeBlock, Kbd, TokenSwatch.',
  },
  {
    layer: 'src/components/ortium/*',
    role: 'Thin HUD layer consuming Monority primitives with zero raw buttons or inline color hex overrides.',
  },
  {
    layer: 'server/*',
    role: 'Express REST API, file-backed Vault persistence, UTC quota guard, and harmonic luminosity scoring.',
  },
];

export function ReferenceSection() {
  return (
    <div className="space-y-14">
      <section id="ref-api" className="scroll-mt-24">
        <p className="font-mono text-xs text-[var(--mr-accent-solid)]">
          Reference · API & Ergonomics
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[var(--mr-text-primary)]">
          Vault API & Controls
        </h1>
        <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-[var(--mr-text-secondary)]">
          The Community Vault is backed by a lightweight Express JSON store enforcing one star
          ignition per client token per UTC day, plus real-time resonance scoring and moderation.
        </p>

        <div className="mt-6 overflow-hidden rounded-[6px] border border-[var(--mr-border-subtle)] bg-[var(--mr-bg-sunken)]">
          <div className="divide-y divide-[var(--mr-border-subtle)]">
            {VAULT_API_DOCS.map((endpoint) => (
              <div
                key={`${endpoint.method}-${endpoint.path}`}
                className="grid grid-cols-1 gap-1.5 px-4 py-3.5 sm:grid-cols-[72px_1.2fr_1.6fr] sm:items-center sm:gap-4"
              >
                <span className="font-mono text-xs font-semibold text-[var(--mr-accent-solid)]">
                  {endpoint.method}
                </span>
                <span className="font-mono text-xs text-[var(--mr-text-primary)]">
                  {endpoint.path}
                </span>
                <span className="text-xs leading-relaxed text-[var(--mr-text-secondary)]">
                  {endpoint.summary}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6">
          <CodeBlock title="Ignite Star Payload" language="HTTP" code={IGNITE_EXAMPLE} />
        </div>
      </section>

      <section
        id="ref-shortcuts"
        className="scroll-mt-24 border-t border-[var(--mr-border-subtle)] pt-10"
      >
        <h2 className="text-xl font-semibold tracking-tight text-[var(--mr-text-primary)]">
          Keyboard & Camera
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--mr-text-secondary)]">
          Keyboard shortcuts activate inside the 3D viewport and suspend automatically whenever a
          modal dialog or the Docs view is active.
        </p>

        <div className="mt-5 overflow-hidden rounded-[6px] border border-[var(--mr-border-subtle)] bg-[var(--mr-bg-sunken)]">
          <div className="divide-y divide-[var(--mr-border-subtle)]">
            {SHORTCUT_DOCS.map((shortcut) => (
              <div
                key={shortcut.action}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1">
                    {shortcut.keys.map((key) => (
                      <Kbd key={key}>{key}</Kbd>
                    ))}
                  </div>
                  <span className="text-sm text-[var(--mr-text-primary)]">{shortcut.action}</span>
                </div>
                <span className="font-mono text-[11px] text-[var(--mr-text-tertiary)]">
                  {shortcut.scope}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="ref-architecture"
        className="scroll-mt-24 border-t border-[var(--mr-border-subtle)] pt-10"
      >
        <h2 className="text-xl font-semibold tracking-tight text-[var(--mr-text-primary)]">
          Module Boundaries
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--mr-text-secondary)]">
          Every active source file in the repository is scoped to a single responsibility under 220
          lines for fast comprehension and predictable refactoring.
        </p>

        <div className="mt-5 grid gap-3">
          {ARCHITECTURE_LAYERS.map((entry) => (
            <Surface
              key={entry.layer}
              elevation="surface"
              className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
            >
              <span className="shrink-0 font-mono text-xs text-[var(--mr-accent-solid)]">
                {entry.layer}
              </span>
              <span className="text-xs leading-relaxed text-[var(--mr-text-secondary)] sm:text-right">
                {entry.role}
              </span>
            </Surface>
          ))}
        </div>
      </section>
    </div>
  );
}
