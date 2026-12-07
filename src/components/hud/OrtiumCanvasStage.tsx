import { useEffect, useMemo, useRef, useState } from 'react';
import { resolveHoverLabel } from '../../engine/labels/hoverLabelResolver';
import { OrtiumEngine } from '../../engine/OrtiumEngine';
import type { GraphicsQuality, ObservatoryFilter, OrtiumMode, PickedBody, VaultStarDTO } from '../../engine/types';
import type { TimeScale } from '../../hooks/useOrtiumHudState';
import { useI18n } from '../../i18n/LocaleContext';
import { Kbd } from '../../ui/Kbd';
import { Surface } from '../../ui/Surface';
import { WebGLFallbackView } from './WebGLFallbackView';

interface OrtiumCanvasStageProps {
  mode: OrtiumMode;
  vaultStars: VaultStarDTO[];
  constellationsVisible: boolean;
  celestialGridVisible: boolean;
  observatoryFilter: ObservatoryFilter;
  orbitsVisible: boolean;
  orbitalMotion: boolean;
  timeScale: TimeScale;
  quality: GraphicsQuality;
  labelsVisible: boolean;
  zenMode: boolean;
  paused?: boolean;
  hintDismissed: boolean;
  engineRef: React.MutableRefObject<OrtiumEngine | null>;
  onSelect: (body: PickedBody | null) => void;
  onUserInteract?: () => void;
  onDismissHint: () => void;
  onResonateFallback: (id: string) => void;
}

export function OrtiumCanvasStage({
  mode,
  vaultStars,
  constellationsVisible,
  celestialGridVisible,
  observatoryFilter,
  orbitsVisible,
  orbitalMotion,
  timeScale,
  quality,
  labelsVisible,
  zenMode,
  paused = false,
  hintDismissed,
  engineRef,
  onSelect,
  onUserInteract,
  onDismissHint,
  onResonateFallback,
}: OrtiumCanvasStageProps) {
  const { locale, ui } = useI18n();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const labelOverlayRef = useRef<HTMLDivElement | null>(null);
  const telemetryRef = useRef<HTMLDivElement | null>(null);
  const initialQualityRef = useRef(quality);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const onUserInteractRef = useRef(onUserInteract);
  onUserInteractRef.current = onUserInteract;

  const [hoveredBody, setHoveredBody] = useState<PickedBody | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);

  const hoveredLabel = useMemo(
    () => resolveHoverLabel(hoveredBody, vaultStars, locale),
    [hoveredBody, vaultStars, locale],
  );

  useEffect(() => {
    const container = mountRef.current;
    const overlay = labelOverlayRef.current;
    if (!container || !overlay) return;

    let engine: OrtiumEngine | null = null;
    try {
      engine = new OrtiumEngine(
        container,
        overlay,
        telemetryRef.current,
        {
          onSelect: (picked) => onSelectRef.current(picked),
          onHover: (picked) => setHoveredBody(picked),
          onUserInteract: () => onUserInteractRef.current?.(),
          onContextError: (reason) => setWebglError(reason),
        },
        initialQualityRef.current,
      );
      engineRef.current = engine;
    } catch (err) {
      setWebglError(err instanceof Error ? err.message : 'WebGL initialization failed.');
    }

    return () => {
      engineRef.current = null;
      engine?.dispose();
    };
  }, [engineRef]);

  useEffect(() => { engineRef.current?.setMode(mode); }, [mode, engineRef]);
  useEffect(() => { engineRef.current?.setVaultStars(vaultStars); }, [vaultStars, engineRef]);
  useEffect(() => { engineRef.current?.setConstellationsVisible(constellationsVisible); }, [constellationsVisible, engineRef]);
  useEffect(() => { engineRef.current?.setCelestialGridVisible(celestialGridVisible); }, [celestialGridVisible, engineRef]);
  useEffect(() => { engineRef.current?.setObservatoryFilter(observatoryFilter); }, [observatoryFilter, engineRef]);
  useEffect(() => { engineRef.current?.setOrbitsVisible(orbitsVisible); }, [orbitsVisible, engineRef]);
  useEffect(() => { engineRef.current?.setOrbitalMotion(orbitalMotion); }, [orbitalMotion, engineRef]);
  useEffect(() => { engineRef.current?.setTimeScale(timeScale); }, [timeScale, engineRef]);
  useEffect(() => { engineRef.current?.setQuality(quality); }, [quality, engineRef]);
  useEffect(() => { engineRef.current?.setLabelsVisible(labelsVisible && !zenMode); }, [labelsVisible, zenMode, engineRef]);
  useEffect(() => { engineRef.current?.setLocale(locale); }, [locale, engineRef]);
  useEffect(() => { engineRef.current?.setPaused(paused); }, [paused, engineRef]);

  if (webglError) {
    return (
      <div className="relative h-full w-full bg-[var(--mr-bg-canvas)]">
        <WebGLFallbackView
          mode={mode}
          vaultStars={vaultStars}
          reason={webglError}
          onResonate={onResonateFallback}
        />
      </div>
    );
  }

  return (
    <div
      className="relative h-full w-full overflow-hidden bg-[var(--mr-bg-canvas)]"
      onPointerDown={hintDismissed ? undefined : onDismissHint}
    >
      <div ref={mountRef} className="h-full w-full" />

      <div
        ref={labelOverlayRef}
        className="pointer-events-none absolute inset-0 overflow-hidden"
      />

      <div
        ref={telemetryRef}
        className={
          zenMode
            ? 'hidden'
            : 'mr-telemetry pointer-events-none absolute right-5 top-[72px] hidden sm:block'
        }
      >
        {ui.stage.calibrating}
      </div>

      {hoveredLabel && !zenMode && (
        <div className="mr-animate-in mr-telemetry pointer-events-none absolute left-5 top-[72px] text-[var(--mr-text-primary)]">
          — {hoveredLabel}
        </div>
      )}

      {!hintDismissed && !zenMode && !hoveredLabel && (
        <div className="pointer-events-none absolute left-1/2 top-[72px] hidden max-w-[calc(100vw-2rem)] -translate-x-1/2 md:block">
          <Surface
            elevation="sunken"
            className="mr-animate-in flex items-center gap-2.5 whitespace-nowrap px-3 py-1.5 text-[11px] text-[var(--mr-text-secondary)]"
          >
            <span>{ui.stage.dragOrbit}</span>
            <span className="text-[var(--mr-text-disabled)]">·</span>
            <span>{ui.stage.scrollZoom}</span>
            <span className="text-[var(--mr-text-disabled)]">·</span>
            <span className="inline-flex items-center gap-1">
              <Kbd>/</Kbd> {ui.stage.searchHint}
            </span>
          </Surface>
        </div>
      )}
    </div>
  );
}
