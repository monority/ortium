import { useCallback, useState } from 'react';
import { toIsoDateInput } from '../data/ephemerisJ2000';
import type { ObservatoryFilter } from '../engine/types';

type ActiveModal = 'ignite' | 'search' | 'share' | 'photo' | null;
export type TimeScale = 0.5 | 1 | 4;

const SCALE_SEQUENCE: readonly TimeScale[] = [0.5, 1, 4];
const FILTER_SEQUENCE: readonly ObservatoryFilter[] = ['optical', 'infrared', 'h-alpha'];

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
