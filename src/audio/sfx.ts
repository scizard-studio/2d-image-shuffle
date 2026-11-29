import { player } from '../state/player';

interface Tone {
  frequency: number;
  endFrequency?: number;
  duration: number;
  delay?: number;
  volume?: number;
  wave?: OscillatorType;
}

const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98];

let context: AudioContext | null = null;

// Browsers only allow audio after a user gesture; every sound here is triggered by one.
function getContext() {
  context ??= new AudioContext();
  if (context.state === 'suspended') void context.resume();
  return context;
}

function play(...tones: Tone[]) {
  if (!player.soundOn) return;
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
  { frequency, duration: 0.5, delay, volume },
  { frequency: frequency * 2, duration: 0.3, delay, volume: volume * 0.35 },
];

const note = (progress: number) =>
  PENTATONIC[Math.min(PENTATONIC.length - 1, Math.floor(progress * PENTATONIC.length))];

export const sfx = {
  click: () => play({ frequency: 900, endFrequency: 700, duration: 0.05, volume: 0.12 }),
  lift: () => play({ frequency: 420, endFrequency: 640, duration: 0.08, volume: 0.12 }),
  drop: () =>
    play({ frequency: 320, endFrequency: 200, duration: 0.1, volume: 0.2, wave: 'triangle' }),
  bump: () => play({ frequency: 180, endFrequency: 130, duration: 0.14, volume: 0.18 }),
  /** progress: 0..1 of the puzzle solved, so later sounds ring higher. */
  correct: (progress: number) =>
    play({ frequency: note(progress), duration: 0.18, volume: 0.1, wave: 'triangle' }),
  join: (progress: number) => play(...chime(note(progress))),
  streak: (count: number) =>
    play(
      ...[0, 1, 2].map((i) => ({
        frequency: 660 * Math.pow(1.12, Math.min(count, 8) + i),
        duration: 0.07,
        delay: i * 0.05,
        volume: 0.08,
        wave: 'square' as const,
      })),
    ),
  peekOpen: () => play({ frequency: 300, endFrequency: 900, duration: 0.18, volume: 0.08 }),
  peekClose: () => play({ frequency: 900, endFrequency: 300, duration: 0.18, volume: 0.08 }),
  whoosh: () =>
    play({ frequency: 200, endFrequency: 1200, duration: 0.25, volume: 0.06, wave: 'sawtooth' }),
  /** Tense two-note sting announcing hard levels. */
  hardSting: (superHard: boolean) =>
    play(
      { frequency: 220, duration: 0.35, volume: 0.14, wave: 'sawtooth' },
      {
        frequency: superHard ? 207.65 : 233.08,
        duration: 0.5,
        delay: 0.3,
        volume: 0.14,
        wave: 'sawtooth',
      },
    ),
  /** Ticks get higher and louder as time runs out. */
  tick: (urgency: number) =>
    play({
      frequency: 1200 + urgency * 600,
      duration: 0.04,
      volume: 0.06 + urgency * 0.06,
      wave: 'square',
    }),
  coin: (delay = 0) =>
    play(
      { frequency: 1567.98, duration: 0.08, delay, volume: 0.1, wave: 'square' },
      { frequency: 2093, duration: 0.18, delay: delay + 0.07, volume: 0.1, wave: 'square' },
    ),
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
  heartBreak: () =>
    play(
      { frequency: 300, endFrequency: 90, duration: 0.4, volume: 0.18, wave: 'sawtooth' },
      { frequency: 150, endFrequency: 60, duration: 0.3, delay: 0.05, volume: 0.12 },
    ),
  popup: () => play({ frequency: 500, endFrequency: 800, duration: 0.12, volume: 0.07 }),
  wheelTick: () => play({ frequency: 1800, duration: 0.02, volume: 0.05, wave: 'square' }),
  prize: () =>
    play(...chime(1046.5, 0, 0.14), ...chime(1318.51, 0.1, 0.14), ...chime(1567.98, 0.2, 0.14)),
  worldUnlock: () =>
    play(
      ...[392, 523.25, 659.25, 783.99, 1046.5, 1318.51].flatMap((f, i) => chime(f, i * 0.09, 0.14)),
    ),
  denied: () =>
    play(
      { frequency: 200, duration: 0.08, volume: 0.12, wave: 'square' },
      { frequency: 160, duration: 0.12, delay: 0.09, volume: 0.12, wave: 'square' },
    ),
};
