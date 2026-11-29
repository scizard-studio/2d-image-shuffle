import { progress } from '../progress';

interface Tone {
  frequency: number;
  endFrequency?: number;
  duration: number;
  delay?: number;
  volume?: number;
  wave?: OscillatorType;
}

const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];

let context: AudioContext | null = null;

// Browsers only allow audio after a user gesture; every sound here is triggered by one.
function getContext() {
  context ??= new AudioContext();
  if (context.state === 'suspended') void context.resume();
  return context;
}

function play(...tones: Tone[]) {
  if (!progress.soundOn) return;
  const ctx = getContext();
  for (const {
    frequency,
    endFrequency,
    duration,
    delay = 0,
    volume = 0.2,
    wave = 'sine',
  } of tones) {
    const start = ctx.currentTime + delay;
    const end = start + duration;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(frequency, start);
    if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(endFrequency, end);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + Math.min(0.01, duration / 4));
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
    oscillator.connect(gain).connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(end);
  }
}

const chime = (frequency: number, delay = 0, volume = 0.18): Tone[] => [
  { frequency, duration: 0.5, delay, volume, wave: 'sine' },
  { frequency: frequency * 2, duration: 0.3, delay, volume: volume * 0.35, wave: 'sine' },
];

export const sfx = {
  click: () => play({ frequency: 900, endFrequency: 700, duration: 0.05, volume: 0.12 }),
  lift: () => play({ frequency: 420, endFrequency: 640, duration: 0.08, volume: 0.12 }),
  drop: () =>
    play({ frequency: 320, endFrequency: 200, duration: 0.1, volume: 0.2, wave: 'triangle' }),
  bump: () => play({ frequency: 180, endFrequency: 130, duration: 0.14, volume: 0.18 }),
  /** completion: 0..1 share of the puzzle joined, so later joins ring higher. */
  join: (completion: number) => {
    const note =
      PENTATONIC[Math.min(PENTATONIC.length - 1, Math.floor(completion * PENTATONIC.length))];
    play(...chime(note));
  },
  peekOpen: () => play({ frequency: 300, endFrequency: 900, duration: 0.18, volume: 0.08 }),
  peekClose: () => play({ frequency: 900, endFrequency: 300, duration: 0.18, volume: 0.08 }),
  win: () =>
    play(
      ...[523.25, 659.25, 783.99, 1046.5, 1318.51].flatMap((f, i) => chime(f, i * 0.11, 0.16)),
      ...[2093, 2637, 3136].map((f, i) => ({
        frequency: f,
        duration: 0.15,
        delay: 0.6 + i * 0.07,
        volume: 0.05,
      })),
    ),
  tick: () => play({ frequency: 1400, duration: 0.04, volume: 0.08, wave: 'square' }),
  fail: () =>
    play(
      { frequency: 392, endFrequency: 370, duration: 0.25, volume: 0.16, wave: 'triangle' },
      {
        frequency: 330,
        endFrequency: 311,
        duration: 0.25,
        delay: 0.22,
        volume: 0.16,
        wave: 'triangle',
      },
      {
        frequency: 262,
        endFrequency: 196,
        duration: 0.6,
        delay: 0.44,
        volume: 0.16,
        wave: 'triangle',
      },
    ),
  unlock: () => play(...chime(783.99, 0, 0.14), ...chime(1174.66, 0.12, 0.14)),
};
