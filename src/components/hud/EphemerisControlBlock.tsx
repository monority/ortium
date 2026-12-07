import { Calendar } from 'lucide-react';
import {
  EPHEMERIS_MAX_ISO,
  EPHEMERIS_MIN_ISO,
  EPHEMERIS_PRESETS,
  toIsoDateInput,
} from '../../astronomy/ephemerisJ2000';
import { useI18n } from '../../i18n/LocaleContext';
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
  const { ui } = useI18n();
  const c = ui.controls;
  const todayIso = toIsoDateInput();

  return (
    <div className="space-y-2 px-3 py-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs text-[var(--mr-text-secondary)]">
          <Calendar className="h-3.5 w-3.5 text-[var(--mr-text-tertiary)]" />
          {c.ephemerisLabel}
        </span>
        <span className="font-mono text-[10px] text-[var(--mr-accent-solid)] tabular-nums">
          {ephemerisDate ?? c.ephemerisLive}
        </span>
      </div>
      <Input
        type="date"
        min={EPHEMERIS_MIN_ISO}
        max={EPHEMERIS_MAX_ISO}
        value={ephemerisIso}
        aria-label={c.ephemerisDateAria}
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
          {c.today}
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
