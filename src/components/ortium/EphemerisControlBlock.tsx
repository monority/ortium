import { Calendar } from 'lucide-react';
import {
  EPHEMERIS_MAX_ISO,
  EPHEMERIS_MIN_ISO,
  EPHEMERIS_PRESETS,
  toIsoDateInput,
} from '../../data/ephemerisJ2000';
import { Button } from '../../ui/Button';
import { Input } from '../../ui/Input';

interface EphemerisControlBlockProps {
  ephemerisIso: string;
  ephemerisDate: string | null;
  onApplyDate: (iso?: string) => void;
}

export function EphemerisControlBlock({
  ephemerisIso,
  ephemerisDate,
  onApplyDate,
}: EphemerisControlBlockProps) {
  const todayIso = toIsoDateInput();

  return (
    <div className="space-y-2 px-3 py-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs text-[var(--mr-text-secondary)]">
          <Calendar className="h-3.5 w-3.5 text-[var(--mr-text-tertiary)]" />
          Ephemeris J2000
        </span>
        <span className="font-mono text-[10px] text-[var(--mr-accent-solid)] tabular-nums">
          {ephemerisDate ?? 'Live'}
        </span>
      </div>
      <Input
        type="date"
        min={EPHEMERIS_MIN_ISO}
        max={EPHEMERIS_MAX_ISO}
        value={ephemerisIso}
        aria-label="Solar System J2000 date"
        onChange={(e) => {
          if (e.target.value) onApplyDate(e.target.value);
        }}
        className="h-8 px-2 font-mono text-xs tabular-nums"
      />
      <div className="flex flex-wrap gap-1">
        <Button
          variant={ephemerisIso === todayIso && ephemerisDate ? 'secondary' : 'outline'}
          size="xs"
          onClick={() => onApplyDate()}
        >
          Today
        </Button>
        {EPHEMERIS_PRESETS.map((preset) => (
          <Button
            key={preset.id}
            variant={ephemerisIso === preset.isoDate && ephemerisDate ? 'secondary' : 'outline'}
            size="xs"
            onClick={() => onApplyDate(preset.isoDate)}
          >
            {preset.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
