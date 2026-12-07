import { useEffect, useRef, useState } from 'react';
import {
  Camera, ChevronUp, Compass, Eye, EyeOff, Play, Search, Shuffle, SlidersHorizontal, Square,
} from 'lucide-react';
import type { OrtiumMode, PickedBody, VaultStarDTO } from '../../engine/types';
import type { OrtiumHudState } from '../../hooks/useOrtiumHudState';
import { useI18n } from '../../i18n/LocaleContext';
import { Button } from '../../ui/Button';
import { Kbd } from '../../ui/Kbd';
import { Surface } from '../../ui/Surface';
import { resolveTargetLabel } from '../../utils/targetLabels';
import { InspectorStrip } from '../inspectors/InspectorStrip';
import { BodyPickerPopover } from './BodyPickerPopover';
import { ControlsPopover } from './ControlsPopover';

type ActivePopover = 'picker' | 'controls' | null;

interface BottomControlDockProps {
  mode: OrtiumMode;
  selected: PickedBody | null;
  vaultStars: VaultStarDTO[];
  hud: OrtiumHudState;
  tourActive: boolean;
  busyAction: boolean;
  feedbackMessage: string | null;
  onSelectTarget: (target: PickedBody | null) => void;
  onApplyEphemerisDate: (iso?: string) => void;
  onDriftRandom: () => void;
  onToggleTour: () => void;
  onCapturePhoto: () => void;
  onOpenSearch: () => void;
  onOpenCompare: (bodyId?: string) => void;
  onResetCamera: () => void;
  onResonate: (star: VaultStarDTO) => void;
  onShareSelected: () => void;
  onReport: (star: VaultStarDTO) => void;
  onDelete: (star: VaultStarDTO) => void;
}

export function BottomControlDock(props: BottomControlDockProps) {
  const { hud } = props;
  const { locale, ui } = useI18n();
  const [popover, setPopover] = useState<ActivePopover>(null);
  const dockRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => { setPopover(null); }, [props.mode, hud.zenMode]);

  useEffect(() => {
    if (!popover) return;
    const onPointerDown = (event: PointerEvent) => {
      if (dockRef.current && !dockRef.current.contains(event.target as Node)) setPopover(null);
    };
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') setPopover(null); };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [popover]);

  if (hud.zenMode) {
    return (
      <div className="fixed bottom-4 right-4 z-30 flex items-center gap-2 pb-[env(safe-area-inset-bottom)] sm:bottom-5 sm:right-5">
        <Button variant="secondary" size="sm" onClick={props.onCapturePhoto} title={ui.dock.photoTitle}>
          <Camera className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{ui.dock.capture}</span>
          <Kbd>P</Kbd>
        </Button>
        <Button variant="secondary" size="sm" onClick={hud.toggleZen}>
          <Eye className="h-3.5 w-3.5" />
          {ui.dock.showHud}
          <Kbd>H</Kbd>
        </Button>
      </div>
    );
  }

  const targetLabel = resolveTargetLabel(props.mode, props.selected, props.vaultStars, locale);

  return (
    <>
      {props.selected && (
        <aside className="mr-animate-in fixed bottom-[76px] left-3 right-3 z-30 max-h-[calc(100dvh-156px)] overflow-y-auto sm:bottom-20 sm:left-5 sm:right-auto sm:w-[356px]">
          <InspectorStrip
            selected={props.selected}
            vaultStars={props.vaultStars}
            busyAction={props.busyAction}
            feedbackMessage={props.feedbackMessage}
            onSelectTarget={props.onSelectTarget}
            onClose={() => props.onSelectTarget(null)}
            onResonate={props.onResonate}
            onShare={props.onShareSelected}
            onCompareBody={props.onOpenCompare}
            onReport={props.onReport}
            onDelete={props.onDelete}
          />
        </aside>
      )}

      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-2 pb-[env(safe-area-inset-bottom)] sm:bottom-5 sm:px-4">
        <div ref={dockRef} className="pointer-events-auto relative flex max-w-full flex-col items-center">
          {popover === 'picker' && (
            <div className="absolute bottom-[calc(100%+10px)] left-0 max-w-[calc(100vw-1.5rem)]">
              <BodyPickerPopover
                mode={props.mode}
                selected={props.selected}
                vaultStars={props.vaultStars}
                onSelect={(target) => { props.onSelectTarget(target); setPopover(null); }}
              />
            </div>
          )}

          {popover === 'controls' && (
            <div className="absolute bottom-[calc(100%+10px)] right-0 max-w-[calc(100vw-1.5rem)]">
              <ControlsPopover
                mode={props.mode}
                hud={hud}
                onApplyEphemerisDate={props.onApplyEphemerisDate}
                onOpenCompare={() => { props.onOpenCompare(); setPopover(null); }}
                onResetCamera={() => { props.onResetCamera(); setPopover(null); }}
              />
            </div>
          )}

          <Surface elevation="sunken" className="flex max-w-[calc(100vw-1rem)] items-center gap-0.5 overflow-x-auto px-1.5 py-1 sm:gap-1">
            <Button
              variant={popover === 'picker' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setPopover((v) => (v === 'picker' ? null : 'picker'))}
              aria-expanded={popover === 'picker'}
            >
              <Compass className="h-3.5 w-3.5" />
              <span className="max-w-[96px] truncate sm:max-w-[126px]">{targetLabel}</span>
              <ChevronUp className="h-3 w-3 text-[var(--mr-text-tertiary)]" />
            </Button>

            <span className="h-4 w-px shrink-0 bg-[var(--mr-border-subtle)]" aria-hidden="true" />

            <Button
              variant={props.tourActive ? 'primary' : 'ghost'}
              size="sm"
              onClick={props.onToggleTour}
              title={props.tourActive ? ui.dock.tourStopTitle : ui.dock.tourStartTitle}
            >
              {props.tourActive ? <Square className="h-3 w-3" /> : <Play className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{props.tourActive ? ui.dock.touring : ui.dock.tour}</span>
            </Button>

            <Button variant="ghost" size="sm" onClick={props.onDriftRandom} title={ui.dock.driftTitle}>
              <Shuffle className="h-3.5 w-3.5" />
              <span className="hidden md:inline">{ui.dock.drift}</span>
            </Button>

            <Button variant="ghost" size="sm" onClick={props.onOpenSearch} title={ui.dock.searchTitle}>
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{ui.dock.search}</span>
              <span className="hidden sm:inline"><Kbd>/</Kbd></span>
            </Button>

            <Button
              variant={popover === 'controls' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setPopover((v) => (v === 'controls' ? null : 'controls'))}
              aria-expanded={popover === 'controls'}
              title={ui.dock.controlsTitle}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{ui.dock.controls}</span>
            </Button>

            <Button variant="ghost" size="sm" iconOnly onClick={props.onCapturePhoto} aria-label={ui.dock.photoTitle} title={ui.dock.photoTitle}>
              <Camera className="h-3.5 w-3.5" />
            </Button>

            <span className="h-4 w-px shrink-0 bg-[var(--mr-border-subtle)]" aria-hidden="true" />

            <Button variant="ghost" size="sm" iconOnly onClick={hud.toggleZen} aria-label={ui.dock.hideHudTitle} title={ui.dock.hideHudTitle}>
              <EyeOff className="h-3.5 w-3.5" />
            </Button>
          </Surface>
        </div>
      </div>
    </>
  );
}
