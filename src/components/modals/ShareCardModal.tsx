import { Check, Copy } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { PickedBody, VaultStarDTO } from '../../engine/types';
import { useI18n } from '../../i18n/LocaleContext';
import { Button } from '../../ui/Button';
import { Dialog } from '../../ui/Dialog';
import { Input } from '../../ui/Input';
import { OrtiumMark } from '../../ui/OrtiumMark';
import { SpectralDot } from '../../ui/SpectralDot';
import { Surface } from '../../ui/Surface';
import { resolveShareDetails } from '../../utils/shareDetails';

interface ShareCardModalProps {
  open: boolean;
  selected: PickedBody | null;
  vaultStars: VaultStarDTO[];
  onClose: () => void;
}

export function ShareCardModal({ open, selected, vaultStars, onClose }: ShareCardModalProps) {
  const { locale, modals } = useI18n();
  const copy = modals.share;
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, []);

  if (!open) return null;

  const details = resolveShareDetails(selected, vaultStars, locale, copy, modals.inspectors.vaultStar);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(details.url);
      setCopied(true);
      if (timerRef.current !== null) clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        setCopied(false);
        timerRef.current = null;
      }, 1800);
    } catch {
      // Clipboard blocked in restricted iframe
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={copy.title}
      subtitle={copy.subtitle}
      closeLabel={modals.inspectors.closeAria}
    >
      <div className="space-y-4">
        <Surface
          elevation="canvas"
          className="relative flex min-h-[224px] flex-col justify-between gap-4 overflow-hidden p-5 sm:aspect-[1200/630] sm:p-6"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.22em] text-[var(--mr-text-primary)]">
              <OrtiumMark className="h-4 w-4" />
              ORTIUM
            </span>
            <SpectralDot spectral={details.spectral} />
          </div>

          <div className="min-w-0">
            <p className="truncate font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--mr-text-tertiary)]">
              {details.subtitle}
            </p>
            <h3 className="mt-1.5 break-words text-lg font-semibold leading-snug tracking-tight text-[var(--mr-text-primary)] sm:text-xl">
              {details.title}
            </h3>
            <p className="mt-2 line-clamp-3 break-words text-xs leading-relaxed text-[var(--mr-text-secondary)] sm:line-clamp-2">
              {details.excerpt}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--mr-border-subtle)] pt-3 font-mono text-[10px] text-[var(--mr-text-tertiary)]">
            <span>{copy.footerTag}</span>
            <span>monority.dev</span>
          </div>
        </Surface>

        <div className="flex items-center gap-2">
          <Input readOnly value={details.url} className="min-w-0 flex-1 font-mono text-xs" />
          <Button variant="primary" size="md" onClick={handleCopy}>
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? copy.copied : copy.copy}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
