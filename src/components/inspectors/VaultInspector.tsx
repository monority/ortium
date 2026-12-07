import { Flag, Share2, Sparkles, Trash2, X } from 'lucide-react';
import type { VaultStarDTO } from '../../engine/types';
import { useI18n } from '../../i18n/LocaleContext';
import { Button } from '../../ui/Button';
import { SpectralDot } from '../../ui/SpectralDot';
import { Surface } from '../../ui/Surface';
import { formatOriginRegion, formatStarTimestamp } from '../../utils/timeFormat';

interface VaultInspectorProps {
  star: VaultStarDTO;
  busyAction: boolean;
  feedbackMessage: string | null;
  onResonate: (star: VaultStarDTO) => void;
  onShare: () => void;
  onReport: (star: VaultStarDTO) => void;
  onDelete: (star: VaultStarDTO) => void;
  onClose: () => void;
}

export function VaultInspector({
  star,
  busyAction,
  feedbackMessage,
  onResonate,
  onShare,
  onReport,
  onDelete,
  onClose,
}: VaultInspectorProps) {
  const { locale, modals } = useI18n();
  const ins = modals.inspectors;
  const originLabel = formatOriginRegion(star.originRegion, locale);
  const createdLabel = formatStarTimestamp(star.createdAt, locale);
  const resonanceUnit = star.visitCount === 1 ? ins.resonanceSingular : ins.resonances;

  return (
    <Surface elevation="raised" className="w-full p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--mr-text-tertiary)]">
            <SpectralDot spectral={star.spectralClass} />
            <span>{`${ins.classLabel} ${star.spectralClass}`}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[var(--mr-accent-solid)] tabular-nums">
              L {Math.round(star.luminosity * 100)}%
            </span>
          </div>
          <h3 className="mt-1.5 break-words text-base font-semibold leading-snug tracking-tight text-[var(--mr-text-primary)]">
            {star.title}
          </h3>
        </div>

        <Button variant="ghost" size="xs" iconOnly onClick={onClose} aria-label={ins.closeAria}>
          <X className="h-3.5 w-3.5" />
        </Button>
      </div>

      <p className="mt-2.5 max-h-36 overflow-y-auto break-words text-[13px] leading-relaxed text-[var(--mr-text-primary)]">
        “{star.message}”
      </p>

      {(originLabel || createdLabel) && (
        <div className="mt-3 flex flex-wrap items-center gap-x-1.5 gap-y-1 border-t border-[var(--mr-border-subtle)] pt-2.5 text-[11px] text-[var(--mr-text-secondary)]">
          {originLabel && <span className="font-medium text-[var(--mr-text-primary)]">{originLabel}</span>}
          {originLabel && createdLabel && (
            <span aria-hidden="true" className="text-[var(--mr-text-disabled)]">·</span>
          )}
          {createdLabel && (
            <span className="font-mono text-[11px] tabular-nums text-[var(--mr-text-tertiary)]">
              {createdLabel}
            </span>
          )}
        </div>
      )}

      <div className="mt-2 flex items-center justify-between gap-2 font-mono text-[11px] text-[var(--mr-text-tertiary)] tabular-nums">
        <span>
          {star.visitCount} {resonanceUnit.toLowerCase()}
        </span>
      </div>

      {feedbackMessage && (
        <p className="mt-2.5 rounded-[4px] border border-[var(--mr-border-subtle)] bg-[var(--mr-bg-sunken)] px-2.5 py-1.5 text-xs leading-snug text-[var(--mr-accent-solid)]">
          {feedbackMessage}
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--mr-border-subtle)] pt-3">
        <div className="flex items-center gap-1.5">
          <Button variant="primary" size="xs" disabled={busyAction} onClick={() => onResonate(star)}>
            <Sparkles className="h-3.5 w-3.5" />
            {ins.resonate}
          </Button>
          <Button variant="outline" size="xs" iconOnly onClick={onShare} aria-label={ins.link} title={ins.link}>
            <Share2 className="h-3.5 w-3.5" />
          </Button>
        </div>

        {star.isMine ? (
          <Button variant="danger" size="xs" disabled={busyAction} onClick={() => onDelete(star)}>
            <Trash2 className="h-3.5 w-3.5" />
            {ins.extinguish}
          </Button>
        ) : (
          <Button variant="ghost" size="xs" disabled={busyAction} onClick={() => onReport(star)}>
            <Flag className="h-3.5 w-3.5" />
            {ins.report}
          </Button>
        )}
      </div>
    </Surface>
  );
}
