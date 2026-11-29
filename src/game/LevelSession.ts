import { CONFIG, type Challenge } from '../config/game.config';
import { player } from '../state/player';
import type { Level } from './levels';

export type SessionEvent =
  | { type: 'change' }
  | { type: 'streak'; count: number }
  | { type: 'warningTick'; challenge: 'time' | 'streak' }
  | { type: 'fail'; reason: Challenge }
  | { type: 'win' }
  | { type: 'resumed' };

export interface Limits {
  moves: number | null;
  seconds: number | null;
  streakSeconds: number | null;
}

/** Share by which the helping hand loosens this level's limits after repeated fails. */
export function assistFor(levelNumber: number) {
  const { failsBeforeHelp, stepPerFail, max } = CONFIG.assist;
  const extraFails = player.failStreak(levelNumber) - failsBeforeHelp + 1;
  return extraFails > 0 ? Math.min(max, extraFails * stepPerFail) : 0;
}

export function computeLimits(level: Level, minSwaps: number): Limits {
  const tier = CONFIG.difficulty[level.tier];
  const ease = 1 + assistFor(level.number);
  const has = (challenge: Challenge) => level.challenges.includes(challenge);
  return {
    moves: has('moves')
      ? Math.ceil(Math.max(minSwaps * tier.moveMultiplier, minSwaps + CONFIG.minExtraMoves) * ease)
      : null,
    seconds: has('time') ? Math.ceil(level.grid * level.grid * tier.secondsPerTile * ease) : null,
    streakSeconds: has('streak')
      ? (tier.streakSeconds + (level.grid - 3) * CONFIG.streakSecondsPerGridStep) * ease
      : null,
  };
}

export class LevelSession {
  readonly limits: Limits;
  movesLeft: number;
  timeLeft: number;
  streakLeft: number;
  streakCount = 0;
  started = false;
  paused = false;
  outcome: 'playing' | 'won' | 'failed' = 'playing';
  failReason: Challenge | null = null;
  coinContinues = 0;
  adContinues = 0;
  private readonly listeners = new Set<(event: SessionEvent) => void>();

  constructor(
    readonly level: Level,
    minSwaps: number,
  ) {
    this.limits = computeLimits(level, minSwaps);
    this.movesLeft = this.limits.moves ?? 0;
    this.timeLeft = this.limits.seconds ?? 0;
    this.streakLeft = this.limits.streakSeconds ?? 0;
  }

  on(listener: (event: SessionEvent) => void) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  get active() {
    return this.started && !this.paused && this.outcome === 'playing';
  }

  get nextContinueCost() {
    const costs = CONFIG.coins.continueCosts;
    return costs[Math.min(this.coinContinues, costs.length - 1)];
  }

  get canContinueWithAd() {
    return this.adContinues < CONFIG.continue.adContinuesPerAttempt;
  }

  /** Starts the clocks on the first touch; from then on leaving the level costs a life. */
  start() {
    if (this.started) return;
    this.started = true;
    player.beginAttempt(this.level.number);
    this.emit({ type: 'change' });
  }

  update(deltaSeconds: number) {
    if (!this.active) return;
    if (this.limits.seconds !== null) {
      this.timeLeft = this.countDown(this.timeLeft, deltaSeconds, CONFIG.warnings.seconds, 'time');
      if (this.timeLeft <= 0) return this.fail('time');
    }
    if (this.limits.streakSeconds !== null) {
      this.streakLeft = this.countDown(
        this.streakLeft,
        deltaSeconds,
        CONFIG.warnings.streakSeconds,
        'streak',
      );
      if (this.streakLeft <= 0) return this.fail('streak');
    }
    this.emit({ type: 'change' });
  }

  recordMove(placedCorrectTile: boolean) {
    if (this.outcome !== 'playing') return;
    if (this.limits.moves !== null) this.movesLeft--;
    if (placedCorrectTile && this.limits.streakSeconds !== null) {
      this.streakLeft = this.limits.streakSeconds;
      this.streakCount++;
      this.emit({ type: 'streak', count: this.streakCount });
    }
    this.emit({ type: 'change' });
  }

  /** Called once a move's animation finishes, so the final move can still win. */
  settle(solved: boolean) {
    if (this.outcome !== 'playing') return;
    if (solved) {
      this.outcome = 'won';
      this.emit({ type: 'win' });
    } else if (this.limits.moves !== null && this.movesLeft <= 0) {
      this.fail('moves');
    }
  }

  continueAfterFail(paidWith: 'coins' | 'ad') {
    if (paidWith === 'coins') this.coinContinues++;
    else this.adContinues++;
    if (this.failReason === 'moves') this.movesLeft += CONFIG.continue.extraMoves;
    if (this.failReason === 'time') this.timeLeft += CONFIG.continue.extraSeconds;
    if (this.failReason === 'streak') this.streakLeft = this.limits.streakSeconds ?? 0;
    this.outcome = 'playing';
    this.failReason = null;
    this.emit({ type: 'resumed' });
    this.emit({ type: 'change' });
  }

  private countDown(value: number, delta: number, warnAt: number, challenge: 'time' | 'streak') {
    const next = Math.max(0, value - delta);
    if (next > 0 && next <= warnAt && Math.ceil(next) !== Math.ceil(value)) {
      this.emit({ type: 'warningTick', challenge });
    }
    return next;
  }

  private fail(reason: Challenge) {
    this.outcome = 'failed';
    this.failReason = reason;
    this.emit({ type: 'change' });
    this.emit({ type: 'fail', reason });
  }

  private emit(event: SessionEvent) {
    this.listeners.forEach((listener) => listener(event));
  }
}
