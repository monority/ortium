import type { SpectralKey } from '../../data/celestialCatalog';
import { getSharedAudioContext } from './audioContextPool';

const SPECTRAL_HZ: Record<SpectralKey, number> = {
  O: 587.33, // D5
  A: 523.25, // C5
  G: 440.0, // A4
  K: 392.0, // G4
  M: 329.63, // E4
};

export function playResonanceChime(spectral: SpectralKey = 'G'): void {
  const ctx = getSharedAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const baseFreq = SPECTRAL_HZ[spectral] ?? 440;

  const oscPrimary = ctx.createOscillator();
  const oscFifth = ctx.createOscillator();
  const gain = ctx.createGain();

  oscPrimary.type = 'sine';
  oscPrimary.frequency.setValueAtTime(baseFreq, now);

  oscFifth.type = 'triangle';
  oscFifth.frequency.setValueAtTime(baseFreq * 1.498, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.075, now + 0.045);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);

  oscPrimary.connect(gain);
  oscFifth.connect(gain);
  gain.connect(ctx.destination);

  oscPrimary.start(now);
  oscFifth.start(now);
  oscPrimary.stop(now + 1.4);
  oscFifth.stop(now + 1.4);
}
