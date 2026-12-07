import { AlertTriangle, RefreshCw } from 'lucide-react';
import { useI18n } from '../../i18n/LocaleContext';
import { Button } from '../../ui/Button';
import { Surface } from '../../ui/Surface';

interface VaultErrorBannerProps {
  message: string;
  retrying: boolean;
  onRetry: () => void;
}

export function VaultErrorBanner({ message, retrying, onRetry }: VaultErrorBannerProps) {
  const { ui } = useI18n();
  return (
    <div className="pointer-events-none fixed inset-x-0 top-[76px] z-20 flex justify-center px-4">
      <Surface
        elevation="raised"
        className="mr-animate-in pointer-events-auto flex max-w-[calc(100vw-2rem)] flex-wrap items-center gap-3 border-[oklch(0.45_0.14_24)] bg-[var(--mr-danger-subtle)] px-3.5 py-2"
      >
        <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[var(--mr-danger-text)]" />
        <div className="min-w-0 flex-1 text-[12px] leading-snug text-[var(--mr-text-primary)]">
          <span className="font-medium">{ui.stage.vaultUnavailable}</span>
          <span className="mx-1.5 text-[var(--mr-text-disabled)]">·</span>
          <span className="text-[var(--mr-text-secondary)]">{message}</span>
        </div>
        <Button size="xs" variant="secondary" disabled={retrying} onClick={onRetry}>
          <RefreshCw className={retrying ? 'h-3 w-3 animate-spin' : 'h-3 w-3'} />
          <span>{retrying ? ui.stage.retrying : ui.stage.retry}</span>
        </Button>
      </Surface>
    </div>
  );
}
