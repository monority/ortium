import { Sparkles } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { SPECTRAL_ORDER, type SpectralKey } from '../../data/spectralCatalog';
import type { VaultQuotaDTO, VaultStarDTO } from '../../engine/types';
import { useI18n } from '../../i18n/LocaleContext';
import { Button } from '../../ui/Button';
import { ChoiceTile } from '../../ui/ChoiceTile';
import { Dialog } from '../../ui/Dialog';
import { Field } from '../../ui/Field';
import { Input } from '../../ui/Input';
import { SpectralDot } from '../../ui/SpectralDot';
import { Surface } from '../../ui/Surface';
import { Textarea } from '../../ui/Textarea';
import { formatUtcCountdown } from '../../utils/timeFormat';

interface IgniteStarModalProps {
  open: boolean;
  quota: VaultQuotaDTO;
  submitting: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (payload: {
    title: string;
    message: string;
    spectralClass: SpectralKey;
  }) => Promise<VaultStarDTO | null>;
  onFocusTodayStar: (id: string) => void;
}

export function IgniteStarModal({
  open,
  quota,
  submitting,
  error,
  onClose,
  onSubmit,
  onFocusTodayStar,
}: IgniteStarModalProps) {
  const { modals } = useI18n();
  const copy = modals.ignite;
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [spectralClass, setSpectralClass] = useState<SpectralKey>('G');
  const [countdown, setCountdown] = useState(() => formatUtcCountdown(quota.nextResetIso));

  useEffect(() => {
    if (!open) return;
    setCountdown(formatUtcCountdown(quota.nextResetIso));
    const timer = window.setInterval(() => setCountdown(formatUtcCountdown(quota.nextResetIso)), 30_000);
    return () => clearInterval(timer);
  }, [open, quota.nextResetIso]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const created = await onSubmit({ title, message, spectralClass });
    if (created) {
      setTitle('');
      setMessage('');
      onClose();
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
      {!quota.canCreateToday ? (
        <div className="space-y-4">
          <Surface elevation="sunken" className="p-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--mr-accent-solid)]">
              {copy.quotaReachedTitle}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--mr-text-secondary)]">
              {copy.quotaReachedBody}{' '}
              <span className="font-mono text-[var(--mr-text-primary)]">({countdown})</span>
            </p>
          </Surface>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={onClose}>
              {copy.cancel}
            </Button>
            {quota.todayStarId && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  onFocusTodayStar(quota.todayStarId as string);
                  onClose();
                }}
              >
                {copy.locateToday}
              </Button>
            )}
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field
            id="ortium-star-title"
            label={copy.starTitleLabel}
            optional
            optionalLabel={copy.optional}
            counter={`${title.length}/48`}
          >
            <Input
              id="ortium-star-title"
              maxLength={48}
              placeholder={copy.starTitlePlaceholder}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </Field>

          <Field id="ortium-star-message" label={copy.messageLabel} counter={`${message.length}/240`}>
            <Textarea
              id="ortium-star-message"
              rows={4}
              maxLength={240}
              required
              minLength={4}
              placeholder={copy.messagePlaceholder}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </Field>

          <div>
            <p className="mb-2 text-xs font-medium text-[var(--mr-text-primary)]">
              {copy.spectralLabel}
            </p>
            <div className="grid grid-cols-5 gap-1.5">
              {SPECTRAL_ORDER.map((key) => (
                <ChoiceTile
                  key={key}
                  selected={spectralClass === key}
                  onClick={() => setSpectralClass(key)}
                  className="px-1.5 py-2"
                >
                  <SpectralDot spectral={key} />
                  <span className="whitespace-nowrap font-mono text-[11px] font-semibold">
                    {`${copy.classShort} ${key}`}
                  </span>
                </ChoiceTile>
              ))}
            </div>
          </div>

          <p className="text-[11px] leading-relaxed text-[var(--mr-text-tertiary)]">
            {copy.privacyHint}
          </p>

          {error && (
            <p
              role="alert"
              className="rounded-[4px] border border-[oklch(0.45_0.14_24)] bg-[var(--mr-danger-subtle)] px-3 py-2 text-xs leading-relaxed text-[var(--mr-danger-text)]"
            >
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--mr-border-subtle)] pt-3">
            <Button variant="ghost" size="sm" onClick={onClose}>
              {copy.cancel}
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={submitting || message.trim().length < 4}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {submitting ? copy.submitting : copy.submit}
            </Button>
          </div>
        </form>
      )}
    </Dialog>
  );
}
