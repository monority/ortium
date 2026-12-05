import { ArrowLeftRight } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  COMPARABLE_BODIES,
  COMPARATOR_PRESETS,
  computeScaleComparison,
  formatDiameter,
  type ScaleMode,
} from '../../data/scaleComparatorCatalog';
import { renderScaleComparisonCanvas } from '../../engine/scaleComparatorCanvas';
import { Button } from '../../ui/Button';
import { Dialog } from '../../ui/Dialog';
import { SegmentedTabs } from '../../ui/SegmentedTabs';

interface ScaleComparatorModalProps {
  open: boolean;
  initialLeftId?: string;
  onClose: () => void;
}

const SCALE_TABS: Array<{ id: ScaleMode; label: string }> = [
  { id: 'linear', label: 'True Scale' },
  { id: 'log', label: 'Log Fit' },
];

export function ScaleComparatorModal({
  open,
  initialLeftId,
  onClose,
}: ScaleComparatorModalProps) {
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

  const leftBody = useMemo(
    () => COMPARABLE_BODIES.find((b) => b.id === leftId) ?? COMPARABLE_BODIES[3],
    [leftId],
  );
  const rightBody = useMemo(
    () => COMPARABLE_BODIES.find((b) => b.id === rightId) ?? COMPARABLE_BODIES[5],
    [rightId],
  );

  const comparison = useMemo(
    () => computeScaleComparison(leftBody, rightBody, scaleMode),
    [leftBody, rightBody, scaleMode],
  );

  useEffect(() => {
    if (!open || !canvasRef.current) return;
    renderScaleComparisonCanvas(canvasRef.current, leftBody, rightBody, comparison);
  }, [open, leftBody, rightBody, comparison]);

  const handleSwap = () => {
    setLeftId(rightId);
    setRightId(leftId);
  };

  const ratioSummary =
    comparison.largerSide === 'equal'
      ? 'Identical equatorial diameter'
      : comparison.largerSide === 'left'
        ? `${leftBody.name} is ${comparison.ratioLabel} than ${rightBody.name}`
        : `${rightBody.name} is ${comparison.ratioLabel} than ${leftBody.name}`;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Scale Comparator"
      subtitle="Compare true equatorial diameters, surface gravity, and orbital context side by side."
    >
      <div className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SegmentedTabs
            options={SCALE_TABS}
            value={scaleMode}
            onChange={setScaleMode}
            ariaLabel="Scale projection mode"
          />
          <Button variant="outline" size="xs" onClick={handleSwap}>
            <ArrowLeftRight className="h-3.5 w-3.5" />
            Swap
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1">
            <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">
              Body A
            </span>
            <select
              aria-label="Select first body"
              value={leftId}
              onChange={(e) => setLeftId(e.target.value)}
              className="mr-field h-8 px-2 text-xs"
            >
              {COMPARABLE_BODIES.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.category})
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1">
            <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--mr-text-tertiary)]">
              Body B
            </span>
            <select
              aria-label="Select second body"
              value={rightId}
              onChange={(e) => setRightId(e.target.value)}
              className="mr-field h-8 px-2 text-xs"
            >
              {COMPARABLE_BODIES.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.category})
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
            {scaleMode === 'linear' ? 'Linear Diameter' : 'Logarithmic Fit'}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-x-3 gap-y-1.5 font-mono text-[11px] tabular-nums">
          <span className="text-[10px] uppercase text-[var(--mr-text-tertiary)]">Metric</span>
          <span className="text-[10px] uppercase text-[var(--mr-text-secondary)]">{leftBody.name}</span>
          <span className="text-[10px] uppercase text-[var(--mr-text-secondary)]">{rightBody.name}</span>

          <span className="text-[var(--mr-text-tertiary)]">Diameter</span>
          <span className="text-[var(--mr-text-primary)]">{formatDiameter(leftBody.diameterKm)}</span>
          <span className="text-[var(--mr-text-primary)]">{formatDiameter(rightBody.diameterKm)}</span>

          <span className="text-[var(--mr-text-tertiary)]">Mass</span>
          <span className="text-[var(--mr-text-primary)]">{leftBody.massEarth}</span>
          <span className="text-[var(--mr-text-primary)]">{rightBody.massEarth}</span>

          <span className="text-[var(--mr-text-tertiary)]">Gravity</span>
          <span className="text-[var(--mr-text-primary)]">{leftBody.gravityLabel}</span>
          <span className="text-[var(--mr-text-primary)]">{rightBody.gravityLabel}</span>

          <span className="text-[var(--mr-text-tertiary)]">Temp</span>
          <span className="text-[var(--mr-text-primary)]">{leftBody.tempLabel}</span>
          <span className="text-[var(--mr-text-primary)]">{rightBody.tempLabel}</span>
        </div>

        <div className="flex flex-wrap gap-1 border-t border-[var(--mr-border-subtle)] pt-2.5">
          {COMPARATOR_PRESETS.map((preset) => (
            <Button
              key={preset.label}
              variant={leftId === preset.left && rightId === preset.right ? 'secondary' : 'outline'}
              size="xs"
              onClick={() => { setLeftId(preset.left); setRightId(preset.right); }}
            >
              {preset.label}
            </Button>
          ))}
        </div>
      </div>
    </Dialog>
  );
}
