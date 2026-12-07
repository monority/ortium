import type { OrtiumMode } from '../types';
import { closeSharedAudioContext, getSharedAudioContext } from './audioContextPool';

interface AmbienceGraph {
  ctx: AudioContext;
  master: GainNode;
  oscA: OscillatorNode;
  oscB: OscillatorNode;
  oscC: OscillatorNode;
  lfo: OscillatorNode;
  noiseSrc: AudioBufferSourceNode;
  filter: BiquadFilterNode;
}

const MODE_HARMONICS: Record<OrtiumMode, [number, number, number, number]> = {
  observatory: [73.42, 110.0, 146.83, 420], // D2 · A2 · D3 (ethereal deep sky)
  system: [65.41, 98.0, 146.83, 360],       // C2 · G2 · D3 (warm heliocentric)
  vault: [82.41, 123.47, 185.0, 520],       // E2 · B2 · F#3 (luminous archive)
};

let graph: AmbienceGraph | null = null;
let isEnabled = false;
let currentMode: OrtiumMode = 'observatory';

function buildSoftNoiseBuffer(ctx: AudioContext): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = sampleRate * 3;
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  let prev = 0;
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    prev = prev * 0.97 + white * 0.03;
    data[i] = prev * 0.45;
  }
  return buffer;
}

function ensureGraph(mode: OrtiumMode): AmbienceGraph | null {
  if (graph && graph.ctx.state !== 'closed') return graph;
  const ctx = getSharedAudioContext();
  if (!ctx) return null;

  try {
    const [f1, f2, f3, cutoff] = MODE_HARMONICS[mode];

    const master = ctx.createGain();
    master.gain.value = 0.0001;
    master.connect(ctx.destination);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;
    filter.Q.value = 1.4;
    filter.connect(master);

    const oscA = ctx.createOscillator();
    oscA.type = 'sine';
    oscA.frequency.value = f1;
    const gainA = ctx.createGain();
    gainA.gain.value = 0.55;
    oscA.connect(gainA).connect(filter);

    const oscB = ctx.createOscillator();
    oscB.type = 'triangle';
    oscB.frequency.value = f2;
    oscB.detune.value = 4.5;
    const gainB = ctx.createGain();
    gainB.gain.value = 0.24;
    oscB.connect(gainB).connect(filter);

    const oscC = ctx.createOscillator();
    oscC.type = 'sine';
    oscC.frequency.value = f3;
    oscC.detune.value = -3.8;
    const gainC = ctx.createGain();
    gainC.gain.value = 0.16;
    oscC.connect(gainC).connect(filter);

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.085;
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = 75;
    lfo.connect(lfoDepth).connect(filter.frequency);

    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = buildSoftNoiseBuffer(ctx);
    noiseSrc.loop = true;
    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.18;
    noiseSrc.connect(noiseGain).connect(filter);

    oscA.start();
    oscB.start();
    oscC.start();
    lfo.start();
    noiseSrc.start();

    graph = { ctx, master, oscA, oscB, oscC, lfo, noiseSrc, filter };
    return graph;
  } catch {
    return null;
  }
}

export function setSpaceAmbienceEnabled(enabled: boolean, mode: OrtiumMode) {
  isEnabled = enabled;
  currentMode = mode;
  if (!enabled) {
    if (!graph) return;
    const now = graph.ctx.currentTime;
    graph.master.gain.cancelScheduledValues(now);
    graph.master.gain.setTargetAtTime(0.0001, now, 0.28);
    return;
  }

  const g = ensureGraph(mode);
  if (!g) return;
  if (g.ctx.state === 'suspended') {
    void g.ctx.resume().catch(() => undefined);
  }
  const now = g.ctx.currentTime;
  g.master.gain.cancelScheduledValues(now);
  g.master.gain.setTargetAtTime(0.042, now, 0.55);
  setSpaceAmbienceMode(mode);
}

export function setSpaceAmbienceMode(mode: OrtiumMode) {
  currentMode = mode;
  if (!graph || !isEnabled) return;
  const [f1, f2, f3, cutoff] = MODE_HARMONICS[mode];
  const now = graph.ctx.currentTime;
  graph.oscA.frequency.setTargetAtTime(f1, now, 0.7);
  graph.oscB.frequency.setTargetAtTime(f2, now, 0.7);
  graph.oscC.frequency.setTargetAtTime(f3, now, 0.7);
  graph.filter.frequency.setTargetAtTime(cutoff, now, 0.7);
}

export function playOpticalTransition() {
  if (!isEnabled || !graph || graph.ctx.state !== 'running') return;
  const { ctx } = graph;
  const now = ctx.currentTime;
  const [root] = MODE_HARMONICS[currentMode];

  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(root * 4, now);
  osc.frequency.exponentialRampToValueAtTime(root * 6, now + 0.36);

  env.gain.setValueAtTime(0.0001, now);
  env.gain.linearRampToValueAtTime(0.018, now + 0.045);
  env.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);

  osc.connect(env).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.45);
}

export function disposeSpaceAmbience() {
  if (graph) {
    try {
      graph.oscA.stop();
      graph.oscB.stop();
      graph.oscC.stop();
      graph.lfo.stop();
      graph.noiseSrc.stop();
    } catch {
      // ignore already stopped nodes
    }
    graph = null;
  }
  closeSharedAudioContext();
  isEnabled = false;
}
