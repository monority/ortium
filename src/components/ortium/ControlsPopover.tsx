import {
  Aperture,
  FastForward,
  Globe,
  Orbit,
  Pause,
  Play,
  RotateCcw,
  Scale,
  Sparkles,
  Tag,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { GraphicsQuality, ObservatoryFilter, OrtiumMode } from '../../engine/types';
import type { OrtiumHudState } from '../../hooks/useOrtiumHudState';
import { Button } from '../../ui/Button';
import { Kbd } from '../../ui/Kbd';
import { SegmentedTabs, type TabOption } from '../../ui/SegmentedTabs';
import { Surface } from '../../ui/Surface';
import { EphemerisControlBlock } from './EphemerisControlBlock';

interface ControlsPopoverProps {
  mode: OrtiumMode;
  hud: OrtiumHudState;
  onApplyEphemerisDate: (iso?: string) => void;
  onOpenCompare: () => void;
  onResetCamera: () => void;
}

const FILTER_LABELS: Record<ObservatoryFilter, string> = {
  optical: 'Optical',
  infrared: 'JWST IR',
  'h-alpha': 'H-α / X-Ray',
};

const QUALITY_OPTIONS: TabOption<GraphicsQuality>[] = [
  { id: 'eco', label: 'Eco' },
  { id: 'standard', label: 'Std' },
  { id: 'ultra', label: 'Ultra' },
];

function ControlRow({ label, control }: { label: string; control: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 px-3 py-2">
      <span className="text-xs text-[var(--mr-text-secondary)]">{label}</span>
      {control}
    </div>
  );
}

export function ControlsPopover({
  mode,
  hud,
  onApplyEphemerisDate,
  onOpenCompare,
  onResetCamera,
}: ControlsPopoverProps) {
  return (
    <Surface elevation="raised" className="mr-animate-in w-[min(292px,calc(100vw-1.5rem))] overflow-hidden">
      <div className="border-b border-[var(--mr-border-subtle)] px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--mr-text-tertiary)]">
        Viewport Controls
      </div>

      <div className="divide-y divide-[var(--mr-border-subtle)]">
        {mode === 'observatory' && (
          <>
            <ControlRow
              label="Constellations"
              control={
                <Button variant={hud.constellationsVisible ? 'secondary' : 'ghost'} size="xs" onClick={hud.toggleConstellations}>
                  <Sparkles className="h-3.5 w-3.5" />
                  {hud.constellationsVisible ? 'Shown' : 'Hidden'}
                </Button>
              }
            />
            <ControlRow
              label="Celestial Grid"
              control={
                <Button variant={hud.celestialGridVisible ? 'secondary' : 'ghost'} size="xs" onClick={hud.toggleCelestialGrid}>
                  <Globe className="h-3.5 w-3.5" />
                  {hud.celestialGridVisible ? 'RA/Dec' : 'Hidden'}
                </Button>
              }
            />
            <ControlRow
              label="Spectral Band"
              control={
                <Button variant={hud.observatoryFilter !== 'optical' ? 'secondary' : 'outline'} size="xs" onClick={hud.cycleObservatoryFilter}>
                  <Aperture className="h-3.5 w-3.5" />
                  {FILTER_LABELS[hud.observatoryFilter]}
                </Button>
              }
            />
          </>
        )}

        {mode === 'system' && (
          <>
            <EphemerisControlBlock
              ephemerisIso={hud.ephemerisIso}
              ephemerisDate={hud.ephemerisDate}
              onApplyDate={onApplyEphemerisDate}
            />
            <ControlRow
              label="Orbital Paths"
              control={
                <Button variant={hud.orbitsVisible ? 'secondary' : 'ghost'} size="xs" onClick={hud.toggleOrbits}>
                  <Orbit className="h-3.5 w-3.5" />
                  {hud.orbitsVisible ? 'Shown' : 'Hidden'}
                </Button>
              }
            />
            <ControlRow
              label="Simulation"
              control={
                <Button variant={hud.orbitalMotion ? 'secondary' : 'ghost'} size="xs" onClick={hud.toggleMotion}>
                  {hud.orbitalMotion ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {hud.orbitalMotion ? 'Playing' : 'Paused'}
                </Button>
              }
            />
            <ControlRow
              label="Time Scale"
              control={
                <Button variant={hud.timeScale !== 1 ? 'secondary' : 'outline'} size="xs" onClick={hud.cycleTimeScale}>
                  <FastForward className="h-3.5 w-3.5" />
                  {hud.timeScale}×
                </Button>
              }
            />
          </>
        )}

        <ControlRow
          label="Graphics"
          control={
            <SegmentedTabs
              variant="segmented"
              options={QUALITY_OPTIONS}
              value={hud.quality}
              onChange={hud.setQuality}
              ariaLabel="Graphics quality preset"
            />
          }
        />

        <ControlRow
          label="Size Comparator"
          control={
            <Button variant="outline" size="xs" onClick={onOpenCompare}>
              <Scale className="h-3.5 w-3.5" />
              Compare
              <Kbd>K</Kbd>
            </Button>
          }
        />

        <ControlRow
          label="3D Callouts"
          control={
            <Button variant={hud.labelsVisible ? 'secondary' : 'ghost'} size="xs" onClick={hud.toggleLabels}>
              <Tag className="h-3.5 w-3.5" />
              {hud.labelsVisible ? 'On' : 'Off'}
            </Button>
          }
        />

        <ControlRow
          label="Space Ambience"
          control={
            <Button variant={hud.audioEnabled ? 'secondary' : 'ghost'} size="xs" onClick={hud.toggleAudio}>
              {hud.audioEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              {hud.audioEnabled ? 'On' : 'Muted'}
            </Button>
          }
        />

        <ControlRow
          label="Camera Frame"
          control={
            <Button variant="outline" size="xs" onClick={onResetCamera}>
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
