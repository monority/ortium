import { useEffect } from 'react';
import {
  disposeSpaceAmbience,
  setSpaceAmbienceEnabled,
  setSpaceAmbienceMode,
} from '../engine/audio/spaceAmbienceAudio';
import type { OrtiumMode } from '../engine/types';

export function useSpaceAmbience(enabled: boolean, mode: OrtiumMode) {
  useEffect(() => {
    setSpaceAmbienceEnabled(enabled, mode);
  }, [enabled, mode]);

  useEffect(() => {
    setSpaceAmbienceMode(mode);
  }, [mode]);

  useEffect(() => () => disposeSpaceAmbience(), []);
}
