import { Sparkles } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type { SpectralKey } from '../../data/celestialCatalog';
import type { VaultQuotaDTO, VaultStarDTO } from '../../engine/types';
import { Button } from '../../ui/Button';
import { ChoiceTile } from '../../ui/ChoiceTile';
import { Dialog } from '../../ui/Dialog';
import { Field } from '../../ui/Field';
import { Input } from '../../ui/Input';
import { SpectralDot } from '../../ui/SpectralDot';
import { Surface } from '../../ui/Surface';
import { Textarea } from '../../ui/Textarea';

const SPECTRAL_ORDER: readonly SpectralKey[] = ['O', 'A', 'G', 'K', 'M'];

function formatCountdown(iso: string): string {
  const remainingMs = Math.max(0, Date.parse(iso) - Date.now());
  const totalMinutes = Math.floor(remainingMs / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m`;
}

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
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [spectralClass, setSpectralClass] = useState<SpectralKey>('G');
  const [countdown, setCountdown] = useState(() => formatCountdown(quota.nextResetIso));

  useEffect(() => {
    if (!open) return;
    setCountdown(formatCountdown(quota.nextResetIso));
    const timer = window.setInterval(() => setCountdown(formatCountdown(quota.nextResetIso)), 30_000);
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
      title="Ignite a Star in the Secret Vault"
      subtitle="Leave one anonymous secret per day (UTC). Its luminosity decays gently unless visitors resonate with it."
    >
      {!quota.canCreateToday ? (
        <div className="space-y-4">
          <Surface elevation="sunken" className="p-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--mr-accent-solid)]">
              Daily Slot Claimed
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--mr-text-secondary)]">
              Your star for today is already drifting in the Vault. A new slot unlocks at 00:00 UTC in{' '}
              <span className="font-mono text-[var(--mr-text-primary)]">{countdown}</span>.
            </p>
          </Surface>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={onClose}>
              Close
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
                Locate My Star
              </Button>
            )}
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field id="ortium-star-title" label="Star Title" optional counter={`${title.length}/48`}>
            <Input
              id="ortium-star-title"
              maxLength={48}
              placeholder="e.g. Midnight Platform"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </Field>

          <Field id="ortium-star-message" label="Secret Fragment" counter={`${message.length}/240`}>
            <Textarea
              id="ortium-star-message"
              rows={4}
              maxLength={240}
              required
              minLength={4}
              placeholder="Write something honest, quiet, or unfinished..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </Field>

          <div>
            <p className="mb-2 text-xs font-medium text-[var(--mr-text-primary)]">
              Spectral Signature
            </p>
            <div className="grid grid-cols-5 gap-1.5">
              {SPECTRAL_ORDER.map((key) => (
                <ChoiceTile
                  key={key}
                  selected={spectralClass === key}
                  onClick={() => setSpectralClass(key)}
                >
                  <SpectralDot spectral={key} />
                  <span className="font-mono text-[11px] font-semibold">Class {key}</span>
                </ChoiceTile>
              ))}
            </div>
          </div>

          {error && <p className="font-mono text-xs text-[var(--mr-danger-text)]">{error}</p>}

          <div className="flex items-center justify-end gap-2 border-t border-[var(--mr-border-subtle)] pt-3">
            <Button variant="ghost" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={submitting || message.trim().length < 4}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {submitting ? 'Igniting...' : 'Ignite Star'}
            </Button>
          </div>
        </form>
      )}
    </Dialog>
  );
}
