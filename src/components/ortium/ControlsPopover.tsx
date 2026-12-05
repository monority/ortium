import {
  Aperture,
  Calendar,
  FastForward,
  Globe,
  Orbit,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Tag,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { OrtiumMode, ObservatoryFilter } from '../../engine/types';
import type { TimeScale } from '../../hooks/useOrtiumHudState';
import { Button } from '../../ui/Button';
import { Kbd } from '../../ui/Kbd';
import { Surface } from '../../ui/Surface';

interface ControlsPopoverProps {
  mode: OrtiumMode;
  constellationsVisible: boolean;
  celestialGridVisible: boolean;
  observatoryFilter: ObservatoryFilter;
  orbitsVisible: boolean;
  orbitalMotion: boolean;
  timeScale: TimeScale;
  ephemerisDate: string | null;
  labelsVisible: boolean;
  audioEnabled: boolean;
  onToggleConstellations: () => void;
  onToggleCelestialGrid: () => void;
  onCycleObservatoryFilter: () => void;
  onToggleOrbits: () => void;
  onToggleMotion: () => void;
  onCycleTimeScale: () => void;
  onApplyLiveEphemeris: () => void;
  onToggleLabels: () => void;
  onToggleAudio: () => void;
  onResetCamera: () => void;
}

const FILTER_LABELS: Record<ObservatoryFilter, string> = {
  optical: 'Optical',
  infrared: 'JWST IR',
  'h-alpha': 'H-α / X-Ray',
};

function ControlRow({ label, control }: { label: string; control: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 px-3 py-2">
      <span className="text-xs text-[var(--mr-text-secondary)]">{label}</span>
      {control}
    </div>
  );
}

export function ControlsPopover(p: ControlsPopoverProps) {
  return (
    <Surface elevation="raised" className="mr-animate-in w-[272px] overflow-hidden">
      <div className="border-b border-[var(--mr-border-subtle)] px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--mr-text-tertiary)]">
        Viewport Controls
      </div>

      <div className="divide-y divide-[var(--mr-border-subtle)]">
        {p.mode === 'observatory' && (
          <>
            <ControlRow
              label="Constellations"
              control={
                <Button variant={p.constellationsVisible ? 'secondary' : 'ghost'} size="xs" onClick={p.onToggleConstellations}>
                  <Sparkles className="h-3.5 w-3.5" />
                  {p.constellationsVisible ? 'Shown' : 'Hidden'}
                </Button>
              }
            />
            <ControlRow
              label="Celestial Grid"
              control={
                <Button variant={p.celestialGridVisible ? 'secondary' : 'ghost'} size="xs" onClick={p.onToggleCelestialGrid}>
                  <Globe className="h-3.5 w-3.5" />
                  {p.celestialGridVisible ? 'RA/Dec' : 'Hidden'}
                </Button>
              }
            />
            <ControlRow
              label="Spectral Band"
              control={
                <Button variant={p.observatoryFilter !== 'optical' ? 'secondary' : 'outline'} size="xs" onClick={p.onCycleObservatoryFilter}>
                  <Aperture className="h-3.5 w-3.5" />
                  {FILTER_LABELS[p.observatoryFilter]}
                </Button>
              }
            />
          </>
        )}

        {p.mode === 'system' && (
          <>
            <ControlRow
              label="Ephemeris J2000"
              control={
                <Button variant={p.ephemerisDate ? 'secondary' : 'outline'} size="xs" onClick={p.onApplyLiveEphemeris}>
                  <Calendar className="h-3.5 w-3.5" />
                  {p.ephemerisDate ?? 'Today'}
                </Button>
              }
            />
            <ControlRow
              label="Orbital Paths"
              control={
                <Button variant={p.orbitsVisible ? 'secondary' : 'ghost'} size="xs" onClick={p.onToggleOrbits}>
                  <Orbit className="h-3.5 w-3.5" />
                  {p.orbitsVisible ? 'Shown' : 'Hidden'}
                </Button>
              }
            />
            <ControlRow
              label="Simulation"
              control={
                <Button variant={p.orbitalMotion ? 'secondary' : 'ghost'} size="xs" onClick={p.onToggleMotion}>
                  {p.orbitalMotion ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {p.orbitalMotion ? 'Playing' : 'Paused'}
                </Button>
              }
            />
            <ControlRow
              label="Time Scale"
              control={
                <Button variant={p.timeScale !== 1 ? 'secondary' : 'outline'} size="xs" onClick={p.onCycleTimeScale}>
                  <FastForward className="h-3.5 w-3.5" />
                  {p.timeScale}×
                </Button>
              }
            />
          </>
        )}

        <ControlRow
          label="3D Callouts"
          control={
            <Button variant={p.labelsVisible ? 'secondary' : 'ghost'} size="xs" onClick={p.onToggleLabels}>
              <Tag className="h-3.5 w-3.5" />
              {p.labelsVisible ? 'On' : 'Off'}
            </Button>
          }
        />

        <ControlRow
          label="Space Ambience"
          control={
            <Button variant={p.audioEnabled ? 'secondary' : 'ghost'} size="xs" onClick={p.onToggleAudio}>
              {p.audioEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              {p.audioEnabled ? 'On' : 'Muted'}
            </Button>
          }
        />

        <ControlRow
          label="Camera Frame"
          control={
            <Button variant="outline" size="xs" onClick={p.onResetCamera}>
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
              <Kbd>R</Kbd>
            </Button>
          }
        />
      </div>
    </Surface>
  );
}
