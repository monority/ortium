import { Sparkles } from 'lucide-react';
import { useI18n } from '../../i18n/LocaleContext';
import { Button } from '../../ui/Button';
import { Surface } from '../../ui/Surface';

interface VaultEmptyStateProps {
  onIgniteClick: () => void;
}

export function VaultEmptyState({ onIgniteClick }: VaultEmptyStateProps) {
  const { ui } = useI18n();
  return (
    <div className="pointer-events-none fixed inset-x-0 top-1/2 z-20 flex -translate-y-1/2 justify-center px-4">
      <Surface
        elevation="raised"
        className="mr-animate-in pointer-events-auto w-full max-w-[360px] p-5 text-center"
      >
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--mr-accent-solid)]">
          {ui.nav.vault}
        </p>
        <h2 className="mt-1.5 text-base font-semibold tracking-tight text-[var(--mr-text-primary)]">
          {ui.stage.emptyVaultTitle}
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-[var(--mr-text-secondary)]">
          {ui.stage.emptyVaultBody}
        </p>
        <div className="mt-4 flex justify-center">
          <Button variant="primary" size="sm" onClick={onIgniteClick}>
            <Sparkles className="h-3.5 w-3.5" />
            {ui.stage.emptyVaultCta}
          </Button>
        </div>
      </Surface>
    </div>
  );
}
