const STORAGE_KEY = 'snapshuffle.save';

export interface SaveData {
  coins: number;
  lives: number;
  /** When the next life started refilling (ms since epoch). */
  livesRefillFrom: number;
  unlimitedLivesUntil: number;
  completed: number[];
  /** Consecutive fails per level number, used by the helping hand. */
  failStreaks: Record<number, number>;
  /** Level being played after the first move; an unfinished attempt costs a life on next launch. */
  activeAttempt: number | null;
  daily: { day: string; freeSpins: number; adSpins: number; coinAds: number };
  soundOn: boolean;
}

export function loadSave(): Partial<SaveData> {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Partial<SaveData>;
  } catch {
    return {};
  }
}

export function writeSave(data: SaveData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Storage can be unavailable (e.g. private browsing); progress then lasts for this session only.
  }
}
