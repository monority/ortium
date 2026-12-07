import { useDocsI18n } from '../../i18n/useDocsI18n';
import { CodeBlock } from '../../ui/CodeBlock';
import { Kbd } from '../../ui/Kbd';
import { Surface } from '../../ui/Surface';

const IGNITE_EXAMPLE = `POST /api/vault/stars
Content-Type: application/json
X-Requested-With: ORTIUM

{
  "title": "For Vega, North of Silence",
  "message": "May this coordinate remain clear through every winter.",
  "spectralClass": "A"
}`;

const LAYER_PATHS = [
  'src/astronomy/*',
  'src/engine/scene/{observatory,solar,spacecraft,vault}/*',
  'src/components/{hud,inspectors,modals,docs}/* · src/i18n/*',
  'server/*',
];

export function ReferenceSection() {
  const { modals, docsCopy, docsCatalog } = useDocsI18n();
  const copy = docsCopy.reference;

  return (
    <div className="space-y-14">
      <section id="ref-api" className="scroll-mt-24">
        <p className="font-mono text-xs text-[var(--mr-accent-solid)]">{copy.kicker}</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[var(--mr-text-primary)]">
          {copy.title}
        </h1>
        <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-[var(--mr-text-secondary)]">
          {copy.intro}
        </p>

        <div className="mt-6 overflow-hidden rounded-[6px] border border-[var(--mr-border-subtle)] bg-[var(--mr-bg-sunken)]">
          <div className="divide-y divide-[var(--mr-border-subtle)]">
            {docsCatalog.vaultApi.map((endpoint) => (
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

        <p className="mt-3 font-mono text-[11px] text-[var(--mr-text-tertiary)]">{copy.apiNote}</p>

        <div className="mt-5">
          <CodeBlock
            title="POST /api/vault/stars"
            language="HTTP"
            code={IGNITE_EXAMPLE}
            copyLabel={modals.share.copy}
            copiedLabel={modals.share.copied}
          />
        </div>
      </section>

      <section
        id="ref-shortcuts"
        className="scroll-mt-24 border-t border-[var(--mr-border-subtle)] pt-10"
      >
        <h2 className="text-xl font-semibold tracking-tight text-[var(--mr-text-primary)]">
          {copy.shortcutsHeading}
        </h2>

        <div className="mt-5 overflow-hidden rounded-[6px] border border-[var(--mr-border-subtle)] bg-[var(--mr-bg-sunken)]">
          <div className="divide-y divide-[var(--mr-border-subtle)]">
            {docsCatalog.shortcuts.map((shortcut) => (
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
          {copy.architectureHeading}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--mr-text-secondary)]">
          {copy.architectureBody}
        </p>

        <div className="mt-5 grid gap-3">
          {copy.boundaries.map((entry, idx) => (
            <Surface
              key={entry.title}
              elevation="surface"
              className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
            >
              <div className="shrink-0">
                <p className="font-mono text-xs text-[var(--mr-accent-solid)]">
                  {LAYER_PATHS[idx] ?? entry.title}
                </p>
                <p className="mt-0.5 text-xs font-medium text-[var(--mr-text-primary)]">
                  {entry.title}
                </p>
              </div>
              <span className="text-xs leading-relaxed text-[var(--mr-text-secondary)] sm:text-right">
                {entry.body}
              </span>
            </Surface>
          ))}
        </div>
      </section>
    </div>
  );
}
