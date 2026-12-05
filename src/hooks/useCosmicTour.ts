import { useCallback, useEffect, useRef, useState } from 'react';
import type { OrtiumMode, PickedBody, VaultStarDTO } from '../engine/types';

const OBSERVATORY_TOUR: readonly PickedBody[] = [
  { kind: 'deep-sky', id: 'm42-orion' },
  { kind: 'deep-sky', id: 'sgr-a-star' },
  { kind: 'deep-sky', id: 'm31-andromeda' },
  { kind: 'deep-sky', id: 'm1-crab' },
  { kind: 'deep-sky', id: 'm57-ring' },
  { kind: 'deep-sky', id: 'm45-pleiades' },
  { kind: 'observatory-star', id: 'sirius-a' },
  { kind: 'observatory-star', id: 'betelgeuse' },
];

const SYSTEM_TOUR: readonly PickedBody[] = [
  { kind: 'sol', id: 'sol' },
  { kind: 'planet', id: 'earth' },
  { kind: 'moon', id: 'moon' },
  { kind: 'planet', id: 'saturn' },
  { kind: 'moon', id: 'titan' },
  { kind: 'comet', id: 'halley' },
  { kind: 'planet', id: 'jupiter' },
  { kind: 'moon', id: 'europa' },
  { kind: 'planet', id: 'pluto' },
  { kind: 'moon', id: 'charon' },
];

const STEP_INTERVAL_MS = 9200;

interface CosmicTourOptions {
  mode: OrtiumMode;
  vaultStars: VaultStarDTO[];
  blocked: boolean;
  onFocusTarget: (target: PickedBody) => void;
}

export function useCosmicTour({ mode, vaultStars, blocked, onFocusTarget }: CosmicTourOptions) {
  const [tourActive, setTourActive] = useState(false);
  const indexRef = useRef(0);
  const focusRef = useRef(onFocusTarget);
  focusRef.current = onFocusTarget;

  const getPlaylist = useCallback((): readonly PickedBody[] => {
    if (mode === 'observatory') return OBSERVATORY_TOUR;
    if (mode === 'system') return SYSTEM_TOUR;
    return [...vaultStars]
      .sort((a, b) => b.luminosity - a.luminosity)
      .slice(0, 8)
      .map((s) => ({ kind: 'vault-star' as const, id: s.id }));
  }, [mode, vaultStars]);

  const stopTour = useCallback(() => {
    setTourActive(false);
  }, []);

  const toggleTour = useCallback(() => {
    setTourActive((prev) => {
      if (prev) return false;
      const list = getPlaylist();
      if (list.length === 0) return false;
      indexRef.current = 0;
      focusRef.current(list[0]);
      return true;
    });
  }, [getPlaylist]);

  // Stop tour automatically if mode changes or a modal/docs overlay opens
  useEffect(() => {
    setTourActive(false);
  }, [mode]);

  useEffect(() => {
    if (blocked && tourActive) setTourActive(false);
  }, [blocked, tourActive]);

  useEffect(() => {
    if (!tourActive) return undefined;
    const timer = window.setInterval(() => {
      const list = getPlaylist();
      if (list.length === 0) {
        setTourActive(false);
        return;
      }
      indexRef.current = (indexRef.current + 1) % list.length;
      focusRef.current(list[indexRef.current]);
    }, STEP_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [tourActive, getPlaylist]);

  return { tourActive, stopTour, toggleTour };
}
