import { CONFIG, type WheelPrize } from '../config/game.config';
import { LEVELS, type Level } from '../game/levels';
import { loadSave, writeSave, type SaveData } from './save';

const REFILL_MS = CONFIG.lives.refillMinutes * 60_000;

const today = () => new Date().toDateString();

const newPlayer = (): SaveData => ({
  coins: CONFIG.coins.start,
  lives: CONFIG.lives.max,
  livesRefillFrom: Date.now(),
  unlimitedLivesUntil: 0,
  completed: [],
  failStreaks: {},
  activeAttempt: null,
  daily: { day: today(), freeSpins: 0, adSpins: 0, coinAds: 0 },
  soundOn: true,
});

let data: SaveData = { ...newPlayer(), ...loadSave() };
const listeners = new Set<() => void>();

function commit() {
  writeSave(data);
  listeners.forEach((listener) => listener());
}

function refillLives() {
  if (data.lives >= CONFIG.lives.max) return;
  const gained = Math.floor((Date.now() - data.livesRefillFrom) / REFILL_MS);
  if (gained <= 0) return;
  data.lives = Math.min(CONFIG.lives.max, data.lives + gained);
  data.livesRefillFrom += gained * REFILL_MS;
}

function daily() {
  if (data.daily.day !== today())
    data.daily = { day: today(), freeSpins: 0, adSpins: 0, coinAds: 0 };
  return data.daily;
}

const hasUnlimitedLives = () => Date.now() < data.unlimitedLivesUntil;

function loseLife() {
  if (hasUnlimitedLives()) return;
  refillLives();
  if (data.lives >= CONFIG.lives.max) data.livesRefillFrom = Date.now();
  data.lives = Math.max(0, data.lives - 1);
}

function recordFail(levelNumber: number) {
  loseLife();
  data.failStreaks[levelNumber] = (data.failStreaks[levelNumber] ?? 0) + 1;
  data.activeAttempt = null;
}

// An attempt still open at launch means the app was closed mid-level, which counts as quitting.
if (data.activeAttempt !== null) {
  recordFail(data.activeAttempt);
  writeSave(data);
}

const isCompleted = (levelNumber: number) => data.completed.includes(levelNumber);

export const player = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  get coins() {
    return data.coins;
  },
  get lives() {
    refillLives();
    return data.lives;
  },
  get hasUnlimitedLives() {
    return hasUnlimitedLives();
  },
  get unlimitedSecondsLeft() {
    return Math.max(0, (data.unlimitedLivesUntil - Date.now()) / 1000);
  },
  get canPlay() {
    return hasUnlimitedLives() || this.lives > 0;
  },
  /** Seconds until the next life, or null when lives are full. */
  get secondsToNextLife() {
    refillLives();
    if (data.lives >= CONFIG.lives.max) return null;
    return (data.livesRefillFrom + REFILL_MS - Date.now()) / 1000;
  },

  isCompleted,
  isUnlocked: (levelNumber: number) => levelNumber === 1 || isCompleted(levelNumber - 1),
  /** The first level not yet completed, or null once everything is done. */
  get nextLevel(): Level | null {
    return LEVELS.find((l) => !isCompleted(l.number)) ?? null;
  },
  completedInWorld: (worldIndex: number) =>
    LEVELS.filter((l) => l.worldIndex === worldIndex && isCompleted(l.number)).length,
  failStreak: (levelNumber: number) => data.failStreaks[levelNumber] ?? 0,

  spendCoins(amount: number) {
    if (data.coins < amount) return false;
    data.coins -= amount;
    commit();
    return true;
  },
  addCoins(amount: number) {
    data.coins += amount;
    commit();
  },
  addLives(amount: number) {
    refillLives();
    data.lives = Math.min(CONFIG.lives.max, data.lives + amount);
    commit();
  },

  beginAttempt(levelNumber: number) {
    data.activeAttempt = levelNumber;
    commit();
  },
  failAttempt(levelNumber: number) {
    recordFail(levelNumber);
    commit();
  },
  /** Records a win and returns the coins earned; the caller grants them via addCoins. */
  winLevel(level: Level) {
    const firstTime = !isCompleted(level.number);
    const reward = firstTime ? CONFIG.coins.winReward[level.tier] : CONFIG.coins.replayReward;
    if (firstTime) data.completed.push(level.number);
    data.failStreaks[level.number] = 0;
    data.activeAttempt = null;
    commit();
    return { reward, firstTime };
  },

  get coinAdsLeft() {
    return CONFIG.ads.coinAdsPerDay - daily().coinAds;
  },
  rewardCoinAd() {
    daily().coinAds++;
    data.coins += CONFIG.ads.coinReward;
    commit();
  },

  get freeSpinAvailable() {
    return daily().freeSpins < CONFIG.wheel.freeSpinsPerDay;
  },
  get adSpinAvailable() {
    return daily().adSpins < CONFIG.wheel.adSpinsPerDay;
  },
  /** Uses a spin and returns the index of a weighted random prize; grant it with claimPrize. */
  spinWheel(kind: 'free' | 'ad') {
    daily()[kind === 'free' ? 'freeSpins' : 'adSpins']++;
    const { prizes } = CONFIG.wheel;
    let roll = Math.random() * prizes.reduce((sum, p) => sum + p.weight, 0);
    const index = Math.max(
      0,
      prizes.findIndex((p) => (roll -= p.weight) < 0),
    );
    commit();
    return index;
  },
  claimPrize(prize: WheelPrize) {
    applyPrize(prize);
    commit();
  },

  get soundOn() {
    return data.soundOn;
  },
  set soundOn(value: boolean) {
    data.soundOn = value;
    commit();
  },

  reset() {
    data = { ...newPlayer(), soundOn: data.soundOn };
    commit();
  },
};

function applyPrize(prize: WheelPrize) {
  if (prize.type === 'coins') data.coins += prize.amount;
  else if (prize.type === 'life') {
    refillLives();
    data.lives = Math.min(CONFIG.lives.max, data.lives + prize.amount);
  } else {
    data.unlimitedLivesUntil =
      Math.max(Date.now(), data.unlimitedLivesUntil) + prize.minutes * 60_000;
  }
}
