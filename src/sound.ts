// Sounds are synthesized with Web Audio, so the single-file build has no audio to download.
// A move is a soft knock. A capture keeps the water drop this game has always used. Check adds
// a brighter note, castling is two knocks, and the ending is a short chord. Nothing loops.

export type Cue = 'move' | 'capture' | 'castle' | 'check' | 'end' | 'draw';

/** Which one-shot a ply should play. Check and mate take priority over a capture or a castle. */
export function cueFor(san: string, captured: string | null): Cue {
  if (san.includes('#') || san.includes('+')) return 'check';
  if (san.startsWith('O-O')) return 'castle';
  if (captured || san.includes('x')) return 'capture';
  return 'move';
}

let ctx: AudioContext | null = null;
let noise: AudioBuffer | null = null;
let enabled = true;

function audio(): AudioContext | null {
  const w = window as Window & { webkitAudioContext?: typeof AudioContext };
  const AC = window.AudioContext || w.webkitAudioContext;
  if (!AC) return null;
  if (!ctx) ctx = new AC();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function noiseBuffer(a: AudioContext): AudioBuffer {
  if (noise && noise.sampleRate === a.sampleRate) return noise;
  const b = a.createBuffer(1, Math.floor(a.sampleRate * 0.05), a.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  noise = b;
  return b;
}

/** A short wooden knock: a noise click plus a low body. */
function knock(when: number, freq: number) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + when;
  const src = a.createBufferSource();
  src.buffer = noiseBuffer(a);
  const bp = a.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 1200;
  bp.Q.value = 0.8;
  const ng = a.createGain();
  ng.gain.setValueAtTime(0.0001, t);
  ng.gain.exponentialRampToValueAtTime(0.16, t + 0.002);
  ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.028);
  src.connect(bp).connect(ng).connect(a.destination);
  src.start(t);
  src.stop(t + 0.04);

  const o = a.createOscillator();
  o.type = 'triangle';
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(78, t + 0.07);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.14, t + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + 0.1);
}

function tone(when: number, freq: number, dur: number, gain: number) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + when;
  const o = a.createOscillator();
  o.type = 'sine';
  o.frequency.setValueAtTime(freq, t);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

/** The capture drop: a sine whose pitch rises as it fades, then a softer echo. */
function drop(when: number, from: number, to: number, gain: number, dur: number) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + when;
  const o = a.createOscillator();
  o.type = 'sine';
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + dur * 0.6);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export const sound = {
  setEnabled(v: boolean) { enabled = v; },
  /** Call from a click or tap so the first move is allowed to make a sound. */
  unlock() { if (enabled) audio(); },
  play(cue: Cue) {
    if (!enabled) return;
    if (cue === 'move') knock(0, 186);
    else if (cue === 'capture') { knock(0, 140); drop(0, 420, 1250, 0.28, 0.16); drop(0.07, 650, 1500, 0.08, 0.12); }
    else if (cue === 'castle') { knock(0, 170); knock(0.07, 220); }
    else if (cue === 'check') { knock(0, 200); tone(0.02, 784, 0.13, 0.05); }
    else if (cue === 'end') { tone(0, 523.25, 0.22, 0.06); tone(0.11, 659.25, 0.3, 0.05); }
    else tone(0, 392, 0.26, 0.05);
  },
};
