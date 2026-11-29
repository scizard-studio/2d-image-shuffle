import { progress } from '../progress';

export const MUSIC_TRACKS = {
  menu: 'assets/audio/menu.mp3',
  puzzle: 'assets/audio/puzzle.mp3',
} as const;

type Track = keyof typeof MUSIC_TRACKS;

const VOLUME = 0.4;

// Music streams through a single HTML audio element instead of Web Audio so long tracks are not
// decoded into memory. Browsers block playback until the first user gesture, so a failed start is
// retried on the next tap.
const audio = new Audio();
audio.loop = true;
audio.volume = VOLUME;
let currentTrack: Track | null = null;

function sync() {
  if (!currentTrack || !progress.musicOn || document.hidden) {
    audio.pause();
    return;
  }
  audio.play().catch(() => undefined);
}

document.addEventListener('pointerdown', () => audio.paused && sync());
document.addEventListener('visibilitychange', sync);

export const music = {
  play(track: Track) {
    if (track !== currentTrack) {
      currentTrack = track;
      audio.src = MUSIC_TRACKS[track];
    }
    sync();
  },
  refresh: sync,
};
