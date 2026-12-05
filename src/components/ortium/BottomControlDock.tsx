import { useEffect, useRef, useState } from 'react';
import {
  ChevronUp,
  Compass,
  Eye,
  EyeOff,
  Play,
  Search,
  Shuffle,
  SlidersHorizontal,
  Square,
} from 'lucide-react';
import type { OrtiumMode, ObservatoryFilter, PickedBody, VaultStarDTO } from '../../engine/types';
import type { TimeScale } from '../../hooks/useOrtiumHudState';
import { Button } from '../../ui/Button';
import { Kbd } from '../../ui/Kbd';
import { Surface } from '../../ui/Surface';
import { resolveTargetLabel } from '../../utils/targetLabels';
import { BodyPickerPopover } from './BodyPickerPopover';
import { ControlsPopover } from './ControlsPopover';
import { InspectorStrip } from './InspectorStrip';

type ActivePopover = 'picker' | 'controls' | null;

interface BottomControlDockProps {
  mode: OrtiumMode;
  selected: PickedBody | null;
  vaultStars: VaultStarDTO[];
  constellationsVisible: boolean;
  celestialGridVisible: boolean;
  observatoryFilter: ObservatoryFilter;
  orbitsVisible: boolean;
  orbitalMotion: boolean;
  timeScale: TimeScale;
  ephemerisDate: string | null;
  labelsVisible: boolean;
  audioEnabled: boolean;
  tourActive: boolean;
  zenMode: boolean;
  busyAction: boolean;
  feedbackMessage: string | null;
  onSelectTarget: (target: PickedBody | null) => void;
  onToggleConstellations: () => void;
  onToggleCelestialGrid: () => void;
  onCycleObservatoryFilter: () => void;
  onToggleOrbits: () => void;
  onToggleMotion: () => void;
  onCycleTimeScale: () => void;
  onApplyLiveEphemeris: () => void;
  onDriftRandom: () => void;
  onToggleTour: () => void;
  onToggleLabels: () => void;
  onToggleAudio: () => void;
  onToggleZen: () => void;
  onOpenSearch: () => void;
  onResetCamera: () => void;
  onResonate: (star: VaultStarDTO) => void;
  onShareSelected: () => void;
  onReport: (star: VaultStarDTO) => void;
  onDelete: (star: VaultStarDTO) => void;
}

export function BottomControlDock(props: BottomControlDockProps) {
  const [popover, setPopover] = useState<ActivePopover>(null);
  const dockRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => { setPopover(null); }, [props.mode, props.zenMode]);

  useEffect(() => {
    if (!popover) return;
    const onPointerDown = (event: PointerEvent) => {
      if (dockRef.current && !dockRef.current.contains(event.target as Node)) setPopover(null);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPopover(null);
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [popover]);

  if (props.zenMode) {
    return (
      <div className="fixed bottom-5 right-5 z-30">
        <Button variant="secondary" size="sm" onClick={props.onToggleZen}>
          <Eye className="h-3.5 w-3.5" />
          Show HUD
          <Kbd>H</Kbd>
        </Button>
      </div>
    );
  }

  const targetLabel = resolveTargetLabel(props.mode, props.selected, props.vaultStars);

  return (
    <>
      {props.selected && (
        <aside className="mr-animate-in fixed bottom-20 left-5 z-30 w-[320px] max-w-[calc(100vw-2.5rem)]">
          <InspectorStrip
            selected={props.selected}
            vaultStars={props.vaultStars}
            busyAction={props.busyAction}
            feedbackMessage={props.feedbackMessage}
            onSelectTarget={props.onSelectTarget}
            onClose={() => props.onSelectTarget(null)}
            onResonate={props.onResonate}
            onShare={props.onShareSelected}
            onReport={props.onReport}
            onDelete={props.onDelete}
          />
        </aside>
      )}

      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-30 flex justify-center px-4">
        <div ref={dockRef} className="pointer-events-auto relative flex flex-col items-center">
          {popover === 'picker' && (
            <div className="absolute bottom-[calc(100%+10px)] left-0">
              <BodyPickerPopover
                mode={props.mode}
                selected={props.selected}
                vaultStars={props.vaultStars}
                onSelect={(target) => { props.onSelectTarget(target); setPopover(null); }}
              />
            </div>
          )}

          {popover === 'controls' && (
            <div className="absolute bottom-[calc(100%+10px)] right-0">
              <ControlsPopover
                mode={props.mode}
                constellationsVisible={props.constellationsVisible}
                celestialGridVisible={props.celestialGridVisible}
                observatoryFilter={props.observatoryFilter}
                orbitsVisible={props.orbitsVisible}
                orbitalMotion={props.orbitalMotion}
                timeScale={props.timeScale}
                ephemerisDate={props.ephemerisDate}
                labelsVisible={props.labelsVisible}
                audioEnabled={props.audioEnabled}
                onToggleConstellations={props.onToggleConstellations}
                onToggleCelestialGrid={props.onToggleCelestialGrid}
                onCycleObservatoryFilter={props.onCycleObservatoryFilter}
                onToggleOrbits={props.onToggleOrbits}
                onToggleMotion={props.onToggleMotion}
                onCycleTimeScale={props.onCycleTimeScale}
                onApplyLiveEphemeris={props.onApplyLiveEphemeris}
                onToggleLabels={props.onToggleLabels}
                onToggleAudio={props.onToggleAudio}
                onResetCamera={() => { props.onResetCamera(); setPopover(null); }}
              />
            </div>
          )}

          <Surface elevation="sunken" className="flex items-center gap-1 px-1.5 py-1">
            <Button
              variant={popover === 'picker' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setPopover((v) => (v === 'picker' ? null : 'picker'))}
              aria-expanded={popover === 'picker'}
            >
              <Compass className="h-3.5 w-3.5" />
              <span className="max-w-[126px] truncate">{targetLabel}</span>
              <ChevronUp className="h-3 w-3 text-[var(--mr-text-tertiary)]" />
            </Button>

            <span className="h-4 w-px bg-[var(--mr-border-subtle)]" aria-hidden="true" />

            <Button
              variant={props.tourActive ? 'primary' : 'ghost'}
              size="sm"
              onClick={props.onToggleTour}
              title={props.tourActive ? 'Stop Cosmic Tour' : 'Start automated Cosmic Tour'}
            >
              {props.tourActive ? <Square className="h-3 w-3" /> : <Play className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{props.tourActive ? 'Touring' : 'Tour'}</span>
            </Button>

            <Button variant="ghost" size="sm" onClick={props.onDriftRandom} title="Drift to random body">
              <Shuffle className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Drift</span>
            </Button>

            <Button variant="ghost" size="sm" onClick={props.onOpenSearch} title="Search sky (/)">
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Search</span>
              <Kbd>/</Kbd>
            </Button>

            <Button
              variant={popover === 'controls' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setPopover((v) => (v === 'controls' ? null : 'controls'))}
              aria-expanded={popover === 'controls'}
              title="Viewport controls"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Controls</span>
            </Button>

            <span className="h-4 w-px bg-[var(--mr-border-subtle)]" aria-hidden="true" />

            <Button
              variant="ghost" size="sm" iconOnly
              onClick={props.onToggleZen}
              aria-label="Hide HUD (H)" title="Hide HUD (H)"
            >
              <EyeOff className="h-3.5 w-3.5" />
            </Button>
          </Surface>
        </div>
      </div>
    </>
  );
}
