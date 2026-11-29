import { LEVELS } from './levels';

const UNLOCKED_KEY = 'fairytale-adventure.unlocked';
const SOUND_KEY = 'fairytale-adventure.sound';
const MUSIC_KEY = 'fairytale-adventure.music';

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage can be unavailable (e.g. private browsing); progress then lasts for this session only.
  }
}

let unlocked = Math.min(Math.max(1, Number(read(UNLOCKED_KEY)) || 1), LEVELS.length);
let soundOn = read(SOUND_KEY) !== 'off';
let musicOn = read(MUSIC_KEY) !== 'off';

export const progress = {
  isUnlocked: (levelNumber: number) => levelNumber <= unlocked,
  get latestUnlocked() {
    return LEVELS[unlocked - 1];
  },
  completeLevel(levelNumber: number) {
    const next = Math.min(levelNumber + 1, LEVELS.length);
    if (next <= unlocked) return false;
    unlocked = next;
    write(UNLOCKED_KEY, String(unlocked));
    return true;
  },
  reset() {
    unlocked = 1;
    write(UNLOCKED_KEY, '1');
  },
  get musicOn() {
    return musicOn;
  },
  set musicOn(value: boolean) {
    musicOn = value;
    write(MUSIC_KEY, value ? 'on' : 'off');
  },
  get soundOn() {
    return soundOn;
  },
  set soundOn(value: boolean) {
    soundOn = value;
    write(SOUND_KEY, value ? 'on' : 'off');
  },
};
