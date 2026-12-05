import type { SpectralKey } from '../../data/celestialCatalog';

const SPECTRAL_HZ: Record<SpectralKey, number> = {
  O: 587.33, // D5
  A: 523.25, // C5
  G: 440.0, // A4
  K: 392.0, // G4
  M: 329.63, // E4
};

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedAudioCtx) sharedAudioCtx = new Ctor();
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function playResonanceChime(spectral: SpectralKey = 'G'): void {
  const ctx = getAudioContext();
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
