import { ArrowLeftRight } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  COMPARABLE_BODIES,
  COMPARATOR_PRESETS,
  computeScaleComparison,
  type ScaleMode,
} from '../../data/scaleComparatorCatalog';
import { renderScaleComparisonCanvas } from '../../engine/scaleComparatorCanvas';
import {
  formatLocalizedDiameter,
  formatLocalizedRatio,
  localizeComparableBody,
} from '../../i18n/catalogLocalization';
import { useI18n } from '../../i18n/LocaleContext';
import { Button } from '../../ui/Button';
import { Dialog } from '../../ui/Dialog';
import { SegmentedTabs, type TabOption } from '../../ui/SegmentedTabs';

interface ScaleComparatorModalProps {
  open: boolean;
  initialLeftId?: string;
  onClose: () => void;
}

export function ScaleComparatorModal({
  open,
  initialLeftId,
  onClose,
}: ScaleComparatorModalProps) {
  const { locale, modals } = useI18n();
  const copy = modals.compare;
  const [leftId, setLeftId] = useState('earth');
  const [rightId, setRightId] = useState('jupiter');
  const [scaleMode, setScaleMode] = useState<ScaleMode>('linear');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!open || !initialLeftId) return;
    if (COMPARABLE_BODIES.some((b) => b.id === initialLeftId)) {
      setLeftId(initialLeftId);
      setRightId(initialLeftId === 'earth' ? 'jupiter' : 'earth');
    }
  }, [open, initialLeftId]);

  const localizedBodies = useMemo(
    () => COMPARABLE_BODIES.map((b) => localizeComparableBody(b, locale)),
    [locale],
  );

  const leftBody = useMemo(
    () => localizedBodies.find((b) => b.id === leftId) ?? localizedBodies[3],
    [localizedBodies, leftId],
  );
  const rightBody = useMemo(
    () => localizedBodies.find((b) => b.id === rightId) ?? localizedBodies[5],
    [localizedBodies, rightId],
  );

  const comparison = useMemo(
    () => computeScaleComparison(leftBody, rightBody, scaleMode),
    [leftBody, rightBody, scaleMode],
  );

  const scaleTabs = useMemo<TabOption<ScaleMode>[]>(
    () => [
      { id: 'linear', label: copy.trueScale },
      { id: 'log', label: copy.logFit },
    ],
    [copy.trueScale, copy.logFit],
  );

  useEffect(() => {
    if (!open || !canvasRef.current) return;
    renderScaleComparisonCanvas(canvasRef.current, leftBody, rightBody, comparison, locale);
  }, [open, leftBody, rightBody, comparison, locale]);

  const handleSwap = () => {
    setLeftId(rightId);
    setRightId(leftId);
  };

  const dominant = Math.max(comparison.ratio, 1 / comparison.ratio);
  const localizedRatio = formatLocalizedRatio(dominant, locale);
  const ratioSummary =
    comparison.largerSide === 'equal'
      ? copy.equalSize
      : comparison.largerSide === 'left'
        ? `${leftBody.name} ${copy.largerThan.replace('{ratio}', localizedRatio)} ${rightBody.name}`
        : `${rightBody.name} ${copy.largerThan.replace('{ratio}', localizedRatio)} ${leftBody.name}`;

  const getBodyName = (id: string) => localizedBodies.find((b) => b.id === id)?.name ?? id;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={copy.title}
      subtitle={copy.subtitle}
      closeLabel={modals.inspectors.closeAria}
    >
      <div className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SegmentedTabs
            options={scaleTabs}
            value={scaleMode}
            onChange={setScaleMode}
            ariaLabel={copy.scaleAria}
          />
          <Button variant="outline" size="xs" onClick={handleSwap}>
            <ArrowLeftRight className="h-3.5 w-3.5" />
            {copy.swap}
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1">
            <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">
              {copy.bodyA}
            </span>
            <select
              aria-label={copy.bodyA}
              value={leftId}
              onChange={(e) => setLeftId(e.target.value)}
              className="mr-field h-8 px-2 text-xs"
            >
              {localizedBodies.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({copy.categories[b.category]})
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1">
            <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">
              {copy.bodyB}
            </span>
            <select
              aria-label={copy.bodyB}
              value={rightId}
              onChange={(e) => setRightId(e.target.value)}
              className="mr-field h-8 px-2 text-xs"
            >
              {localizedBodies.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({copy.categories[b.category]})
                </option>
              ))}
            </select>
          </label>
        </div>

        <canvas
          ref={canvasRef}
          className="block h-[210px] w-full rounded-[var(--mr-radius-sm)] border border-[var(--mr-border-subtle)] bg-[var(--mr-bg-canvas)]"
        />

        <div className="flex flex-wrap items-center justify-between gap-2 border-y border-[var(--mr-border-subtle)] py-2">
          <span className="text-xs font-medium text-[var(--mr-accent-solid)]">{ratioSummary}</span>
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">
            {scaleMode === 'linear' ? copy.trueScale : copy.logFit}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-x-3 gap-y-1.5 font-mono text-[11px] tabular-nums">
          <span className="min-w-0 break-words text-[10px] uppercase text-[var(--mr-text-tertiary)]">
            {copy.metricColumn}
          </span>
          <span className="min-w-0 truncate text-[10px] uppercase text-[var(--mr-text-secondary)]">{leftBody.name}</span>
          <span className="min-w-0 truncate text-[10px] uppercase text-[var(--mr-text-secondary)]">{rightBody.name}</span>

          <span className="min-w-0 break-words text-[var(--mr-text-tertiary)]">{copy.metricDiameter}</span>
          <span className="min-w-0 break-words text-[var(--mr-text-primary)]">{formatLocalizedDiameter(leftBody.diameterKm, locale)}</span>
          <span className="min-w-0 break-words text-[var(--mr-text-primary)]">{formatLocalizedDiameter(rightBody.diameterKm, locale)}</span>

          <span className="min-w-0 break-words text-[var(--mr-text-tertiary)]">{copy.metricMass}</span>
          <span className="min-w-0 break-words text-[var(--mr-text-primary)]">{leftBody.massEarth}</span>
          <span className="min-w-0 break-words text-[var(--mr-text-primary)]">{rightBody.massEarth}</span>

          <span className="min-w-0 break-words text-[var(--mr-text-tertiary)]">{copy.metricGravity}</span>
          <span className="min-w-0 break-words text-[var(--mr-text-primary)]">{leftBody.gravityLabel}</span>
          <span className="min-w-0 break-words text-[var(--mr-text-primary)]">{rightBody.gravityLabel}</span>

          <span className="min-w-0 break-words text-[var(--mr-text-tertiary)]">{copy.metricTemp}</span>
          <span className="min-w-0 break-words text-[var(--mr-text-primary)]">{leftBody.tempLabel}</span>
          <span className="min-w-0 break-words text-[var(--mr-text-primary)]">{rightBody.tempLabel}</span>
        </div>

        <div className="flex flex-wrap gap-1 border-t border-[var(--mr-border-subtle)] pt-2.5">
          {COMPARATOR_PRESETS.map((preset) => (
            <Button
              key={preset.label}
              variant={leftId === preset.left && rightId === preset.right ? 'secondary' : 'outline'}
              size="xs"
              onClick={() => { setLeftId(preset.left); setRightId(preset.right); }}
            >
              {getBodyName(preset.left)} vs {getBodyName(preset.right)}
            </Button>
          ))}
        </div>
      </div>
    </Dialog>
  );
}
