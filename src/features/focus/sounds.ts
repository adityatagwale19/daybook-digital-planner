/*
 * Background sounds for focus, made in the browser with the Web Audio API (no files to load):
 * white, pink (soft rain) and brown (deep rumble, like a distant waterfall) noise.
 */
export type SoundId = 'off' | 'rain' | 'brown' | 'white';

export const SOUNDS: { id: SoundId; label: string }[] = [
  { id: 'off', label: 'Off' },
  { id: 'rain', label: 'Rain' },
  { id: 'brown', label: 'Waterfall' },
  { id: 'white', label: 'White noise' },
];

let ctx: AudioContext | null = null;
let src: AudioBufferSourceNode | null = null;
let gain: GainNode | null = null;

function noise(c: AudioContext, kind: Exclude<SoundId, 'off'>) {
  const len = c.sampleRate * 4;
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  let b0 = 0,
    b1 = 0,
    b2 = 0,
    last = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (kind === 'white') d[i] = w * 0.25;
    else if (kind === 'brown') {
      last = (last + 0.02 * w) / 1.02;
      d[i] = last * 3;
    } else {
      // Paul Kellet's cheap pink noise
      b0 = 0.99765 * b0 + w * 0.099046;
      b1 = 0.963 * b1 + w * 0.2965164;
      b2 = 0.57 * b2 + w * 1.0526913;
      d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.06;
    }
  }
  return buf;
}

/** Plays a sound on loop, replacing any sound already playing. 'off' stops it. */
export function playSound(id: SoundId, volume: number) {
  src?.stop();
  src = null;
  if (id === 'off') return;
  ctx ??= new AudioContext();
  void ctx.resume();
  gain ??= ctx.createGain();
  gain.connect(ctx.destination);
  gain.gain.value = volume;
  src = ctx.createBufferSource();
  src.buffer = noise(ctx, id);
  src.loop = true;
  src.connect(gain);
  src.start();
}

export function setVolume(volume: number) {
  if (gain) gain.gain.value = volume;
}
