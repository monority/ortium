import {
  Aperture, FastForward, Globe, Orbit, Pause, Play, RotateCcw, Scale, Sparkles, Tag, Volume2, VolumeX,
} from 'lucide-react';
import { useMemo } from 'react';
import type { GraphicsQuality, ObservatoryFilter, OrtiumMode } from '../../engine/types';
import type { OrtiumHudState } from '../../hooks/useOrtiumHudState';
import { useI18n } from '../../i18n/LocaleContext';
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
  const { ui } = useI18n();
  const c = ui.controls;

  const filterLabels: Record<ObservatoryFilter, string> = {
    optical: c.filterOptical,
    infrared: c.filterInfrared,
    'h-alpha': c.filterHAlpha,
  };

  const qualityOptions = useMemo<TabOption<GraphicsQuality>[]>(
    () => [
      { id: 'eco', label: c.qualityEco },
      { id: 'standard', label: c.qualityStd },
      { id: 'ultra', label: c.qualityUltra },
    ],
    [c.qualityEco, c.qualityStd, c.qualityUltra],
  );

  return (
    <Surface elevation="raised" className="mr-animate-in w-[min(292px,calc(100vw-1.5rem))] overflow-hidden">
      <div className="border-b border-[var(--mr-border-subtle)] px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--mr-text-tertiary)]">
        {c.header}
      </div>

      <div className="divide-y divide-[var(--mr-border-subtle)]">
        {mode === 'observatory' && (
          <>
            <ControlRow
              label={c.constellations}
              control={
                <Button variant={hud.constellationsVisible ? 'secondary' : 'ghost'} size="xs" onClick={hud.toggleConstellations}>
                  <Sparkles className="h-3.5 w-3.5" />
                  {hud.constellationsVisible ? c.shown : c.hidden}
                </Button>
              }
            />
            <ControlRow
              label={c.celestialGrid}
              control={
                <Button variant={hud.celestialGridVisible ? 'secondary' : 'ghost'} size="xs" onClick={hud.toggleCelestialGrid}>
                  <Globe className="h-3.5 w-3.5" />
                  {hud.celestialGridVisible ? 'RA/Dec' : c.hidden}
                </Button>
              }
            />
            <ControlRow
              label={c.spectralBand}
              control={
                <Button variant={hud.observatoryFilter !== 'optical' ? 'secondary' : 'outline'} size="xs" onClick={hud.cycleObservatoryFilter}>
                  <Aperture className="h-3.5 w-3.5" />
                  {filterLabels[hud.observatoryFilter]}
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
              label={c.orbitalPaths}
              control={
                <Button variant={hud.orbitsVisible ? 'secondary' : 'ghost'} size="xs" onClick={hud.toggleOrbits}>
                  <Orbit className="h-3.5 w-3.5" />
                  {hud.orbitsVisible ? c.shown : c.hidden}
                </Button>
              }
            />
            <ControlRow
              label={c.simulation}
              control={
                <Button variant={hud.orbitalMotion ? 'secondary' : 'ghost'} size="xs" onClick={hud.toggleMotion}>
                  {hud.orbitalMotion ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {hud.orbitalMotion ? c.playing : c.paused}
                </Button>
              }
            />
            <ControlRow
              label={c.timeScale}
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
          label={c.graphics}
          control={
            <SegmentedTabs
              variant="segmented"
              options={qualityOptions}
              value={hud.quality}
              onChange={hud.setQuality}
              ariaLabel={c.qualityAria}
            />
          }
        />

        <ControlRow
          label={c.sizeComparator}
          control={
            <Button variant="outline" size="xs" onClick={onOpenCompare}>
              <Scale className="h-3.5 w-3.5" />
              {c.compare}
              <Kbd>K</Kbd>
            </Button>
          }
        />

        <ControlRow
          label={c.callouts3d}
          control={
            <Button variant={hud.labelsVisible ? 'secondary' : 'ghost'} size="xs" onClick={hud.toggleLabels}>
              <Tag className="h-3.5 w-3.5" />
              {hud.labelsVisible ? c.on : c.off}
            </Button>
          }
        />

        <ControlRow
          label={c.spaceAmbience}
          control={
            <Button variant={hud.audioEnabled ? 'secondary' : 'ghost'} size="xs" onClick={hud.toggleAudio}>
              {hud.audioEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              {hud.audioEnabled ? c.on : c.muted}
            </Button>
          }
        />

        <ControlRow
          label={c.cameraFrame}
          control={
            <Button variant="outline" size="xs" onClick={onResetCamera}>
              <RotateCcw className="h-3.5 w-3.5" />
              {c.reset}
              <Kbd>R</Kbd>
            </Button>
          }
        />
      </div>
    </Surface>
  );
}
