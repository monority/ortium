import { useCallback, useState } from 'react';
import { toIsoDateInput } from '../astronomy/ephemerisJ2000';
import type { GraphicsQuality, ObservatoryFilter } from '../engine/types';

type ActiveModal = 'ignite' | 'search' | 'share' | 'photo' | 'compare' | null;
export type TimeScale = 0.5 | 1 | 4;

const SCALE_SEQUENCE: readonly TimeScale[] = [0.5, 1, 4];
const FILTER_SEQUENCE: readonly ObservatoryFilter[] = ['optical', 'infrared', 'h-alpha'];
const QUALITY_STORAGE_KEY = 'ortium-quality';

function readInitialQuality(): GraphicsQuality {
  if (typeof window === 'undefined') return 'ultra';
  try {
    const saved = window.localStorage.getItem(QUALITY_STORAGE_KEY);
    if (saved === 'eco' || saved === 'standard' || saved === 'ultra') return saved;
  } catch {
    // Storage restricted
  }
  const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  return coarse || window.innerWidth < 768 ? 'standard' : 'ultra';
}

export function useOrtiumHudState() {
  const [constellationsVisible, setConstellationsVisible] = useState(true);
  const [celestialGridVisible, setCelestialGridVisible] = useState(false);
  const [observatoryFilter, setObservatoryFilter] = useState<ObservatoryFilter>('optical');
  const [orbitsVisible, setOrbitsVisible] = useState(true);
  const [orbitalMotion, setOrbitalMotion] = useState(true);
  const [timeScale, setTimeScale] = useState<TimeScale>(1);
  const [labelsVisible, setLabelsVisible] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [zenMode, setZenMode] = useState(false);
  const [hintDismissed, setHintDismissed] = useState(false);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [ephemerisIso, setEphemerisIso] = useState<string>(() => toIsoDateInput());
  const [ephemerisDate, setEphemerisDate] = useState<string | null>(null);
  const [quality, setQualityState] = useState<GraphicsQuality>(readInitialQuality);
  const [compareBodyId, setCompareBodyId] = useState<string | undefined>(undefined);

  const setQuality = useCallback((next: GraphicsQuality) => {
    setQualityState(next);
    try {
      window.localStorage.setItem(QUALITY_STORAGE_KEY, next);
    } catch {
      // Storage restricted
    }
  }, []);

  const openCompare = useCallback((bodyId?: string) => {
    setCompareBodyId(bodyId);
    setActiveModal('compare');
  }, []);

  const toggleConstellations = useCallback(() => setConstellationsVisible((v) => !v), []);
  const toggleCelestialGrid = useCallback(() => setCelestialGridVisible((v) => !v), []);
  const cycleObservatoryFilter = useCallback(() => {
    setObservatoryFilter((cur) => FILTER_SEQUENCE[(FILTER_SEQUENCE.indexOf(cur) + 1) % FILTER_SEQUENCE.length]);
  }, []);
  const toggleOrbits = useCallback(() => setOrbitsVisible((v) => !v), []);
  const toggleMotion = useCallback(() => setOrbitalMotion((v) => !v), []);
  const cycleTimeScale = useCallback(() => {
    setTimeScale((cur) => SCALE_SEQUENCE[(SCALE_SEQUENCE.indexOf(cur) + 1) % SCALE_SEQUENCE.length]);
  }, []);
  const toggleLabels = useCallback(() => setLabelsVisible((v) => !v), []);
  const toggleAudio = useCallback(() => setAudioEnabled((v) => !v), []);
  const toggleZen = useCallback(() => setZenMode((v) => !v), []);
  const dismissHint = useCallback(() => setHintDismissed(true), []);
  const closeModal = useCallback(() => setActiveModal(null), []);
  const markEphemerisDate = useCallback((iso: string, label: string) => {
    setEphemerisIso(iso);
    setEphemerisDate(label);
  }, []);

  return {
    constellationsVisible,
    celestialGridVisible,
    observatoryFilter,
    orbitsVisible,
    orbitalMotion,
    timeScale,
    labelsVisible,
    audioEnabled,
    zenMode,
    hintDismissed,
    activeModal,
    ephemerisIso,
    ephemerisDate,
    quality,
    compareBodyId,
    setQuality,
    openCompare,
    setZenMode,
    setActiveModal,
    closeModal,
    dismissHint,
    markEphemerisDate,
    toggleConstellations,
    toggleCelestialGrid,
    cycleObservatoryFilter,
    toggleOrbits,
    toggleMotion,
    cycleTimeScale,
    toggleLabels,
    toggleAudio,
    toggleZen,
  };
}

export type OrtiumHudState = ReturnType<typeof useOrtiumHudState>;
