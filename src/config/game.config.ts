/**
 * Every tunable number and the full level list live here, so balancing never requires touching
 * game logic. Times are in seconds unless the name says otherwise.
 */

export type Tier = 'easy' | 'medium' | 'hard' | 'superHard';
export type Challenge = 'moves' | 'time' | 'streak';
export type WorldId = 'animals' | 'places' | 'food' | 'nature' | 'cities';

export interface LevelConfig {
  /** Path inside assets/images/{puzzles,thumbnails}/ without extension. */
  image: string;
  grid: number;
  tier: Tier;
  challenges: Challenge[];
  credit?: { author: string; source: string; url: string };
}

export interface WorldConfig {
  id: WorldId;
  color: string;
  icon: 'pets' | 'photo_camera' | 'restaurant' | 'landscape' | 'location_city';
  levels: LevelConfig[];
}

export type WheelPrize =
  | { type: 'coins'; amount: number; weight: number }
  | { type: 'life'; amount: number; weight: number }
  | { type: 'unlimitedLives'; minutes: number; weight: number };

export const CONFIG = {
  lives: {
    max: 5,
    refillMinutes: 30,
  },

  coins: {
    start: 150,
    peekCost: 10,
    /** Cost of each continue within one attempt; the last value repeats. */
    continueCosts: [50, 100],
    winReward: { easy: 5, medium: 10, hard: 20, superHard: 40 } satisfies Record<Tier, number>,
    replayReward: 2,
  },

  continue: {
    extraMoves: 5,
    extraSeconds: 15,
    adContinuesPerAttempt: 1,
  },

  peek: {
    durationSeconds: 2.5,
  },

  ads: {
    /** Length of the stand-in ad shown until real ads are added in the phone app. */
    fakeAdSeconds: 2,
    coinReward: 30,
    coinAdsPerDay: 5,
    lifeReward: 1,
  },

  wheel: {
    freeSpinsPerDay: 1,
    adSpinsPerDay: 1,
    spinSeconds: 4,
    prizes: [
      { type: 'coins', amount: 10, weight: 25 },
      { type: 'life', amount: 1, weight: 15 },
      { type: 'coins', amount: 20, weight: 20 },
      { type: 'unlimitedLives', minutes: 30, weight: 8 },
      { type: 'coins', amount: 30, weight: 15 },
      { type: 'coins', amount: 100, weight: 5 },
      { type: 'coins', amount: 50, weight: 10 },
      { type: 'coins', amount: 250, weight: 2 },
    ] satisfies WheelPrize[] as WheelPrize[],
  },

  /**
   * Limits are derived from each shuffle so every attempt is equally fair:
   * moves = fewest swaps needed × moveMultiplier (at least fewest + minExtraMoves),
   * time = tiles × secondsPerTile, streak window = streakSeconds + bonus per grid step above 3×3.
   */
  difficulty: {
    easy: { moveMultiplier: 2, secondsPerTile: 6, streakSeconds: 12 },
    medium: { moveMultiplier: 1.6, secondsPerTile: 4.5, streakSeconds: 9 },
    hard: { moveMultiplier: 1.3, secondsPerTile: 3.5, streakSeconds: 7 },
    superHard: { moveMultiplier: 1.15, secondsPerTile: 3, streakSeconds: 5 },
  } satisfies Record<
    Tier,
    { moveMultiplier: number; secondsPerTile: number; streakSeconds: number }
  >,
  minExtraMoves: 2,
  streakSecondsPerGridStep: 2,

  /** Quietly loosens all limits of a level the player keeps failing. */
  assist: {
    failsBeforeHelp: 3,
    stepPerFail: 0.1,
    max: 0.3,
  },

  warnings: {
    seconds: 10,
    moves: 5,
    streakSeconds: 2.5,
  },

  board: {
    /** Gap between unjoined tiles, as a share of a tile's width. */
    gap: 0.03,
    /** Corner rounding of unjoined tiles, as a share of a tile's width. */
    cornerRadius: 0.07,
    snapMs: 160,
    revealMs: 900,
    shuffleMs: 550,
  },

  juice: {
    joinPunchScale: 1.08,
    winPunchScale: 1.06,
    failShakePx: 14,
    sparkleCount: 14,
    confettiCount: 60,
    introMs: 1500,
    streakPopupMinCount: 2,
  },
};

const level = (
  image: string,
  grid: number,
  tier: Tier,
  ...challenges: Challenge[]
): LevelConfig => ({
  image,
  grid,
  tier,
  challenges,
});

// Each world follows a saw-tooth curve: easy start, hard spikes, easier rest levels after them.
// Images are placeholders until the real category photos are chosen.
export const WORLDS: WorldConfig[] = [
  {
    id: 'animals',
    color: '#34D399',
    icon: 'pets',
    levels: [
      level('chapter-1/level-1', 3, 'easy', 'moves'),
      level('chapter-1/level-2', 3, 'easy', 'time'),
      level('chapter-1/level-3', 3, 'medium', 'moves'),
      level('chapter-1/level-4', 3, 'medium', 'streak'),
      level('chapter-1/level-5', 4, 'hard', 'moves', 'time'),
      level('chapter-1/level-6', 3, 'easy', 'time'),
      level('chapter-1/level-7', 3, 'medium', 'streak'),
      level('chapter-1/level-8', 4, 'hard', 'moves', 'streak'),
      level('chapter-1/level-9', 3, 'medium', 'moves'),
      level('chapter-1/level-10', 4, 'superHard', 'time', 'moves'),
    ],
  },
  {
    id: 'places',
    color: '#38BDF8',
    icon: 'photo_camera',
    levels: [
      level('chapter-2/level-11', 4, 'easy', 'moves'),
      level('chapter-2/level-12', 4, 'easy', 'time'),
      level('chapter-2/level-13', 4, 'medium', 'moves'),
      level('chapter-2/level-14', 4, 'medium', 'streak'),
      level('chapter-2/level-15', 4, 'hard', 'moves', 'time'),
      level('chapter-2/level-16', 4, 'easy', 'time'),
      level('chapter-2/level-17', 4, 'medium', 'streak'),
      level('chapter-2/level-18', 4, 'hard', 'moves', 'streak'),
      level('chapter-2/level-19', 4, 'medium', 'moves'),
      level('chapter-2/level-20', 4, 'superHard', 'time', 'moves'),
    ],
  },
  {
    id: 'food',
    color: '#FB923C',
    icon: 'restaurant',
    levels: [
      level('chapter-3/level-21', 4, 'easy', 'moves'),
      level('chapter-3/level-22', 4, 'easy', 'time'),
      level('chapter-3/level-23', 4, 'medium', 'moves'),
      level('chapter-3/level-24', 4, 'medium', 'streak'),
      level('chapter-3/level-25', 5, 'hard', 'moves', 'time'),
      level('chapter-3/level-26', 4, 'easy', 'time'),
      level('chapter-3/level-27', 4, 'medium', 'streak'),
      level('chapter-3/level-28', 5, 'hard', 'moves', 'streak'),
      level('chapter-3/level-29', 4, 'medium', 'moves'),
      level('chapter-3/level-30', 5, 'superHard', 'time', 'moves'),
    ],
  },
  {
    id: 'nature',
    color: '#2DD4BF',
    icon: 'landscape',
    levels: [
      level('chapter-4/level-31', 5, 'easy', 'moves'),
      level('chapter-4/level-32', 5, 'easy', 'time'),
      level('chapter-4/level-33', 5, 'medium', 'moves'),
      level('chapter-4/level-34', 5, 'medium', 'streak'),
      level('chapter-4/level-35', 5, 'hard', 'moves', 'time'),
      level('chapter-4/level-36', 5, 'easy', 'time'),
      level('chapter-4/level-37', 5, 'medium', 'streak'),
      level('chapter-4/level-38', 5, 'hard', 'moves', 'streak'),
      level('chapter-4/level-39', 5, 'medium', 'moves'),
      level('chapter-4/level-40', 5, 'superHard', 'time', 'moves'),
    ],
  },
  {
    id: 'cities',
    color: '#818CF8',
    icon: 'location_city',
    levels: [
      level('chapter-5/level-41', 5, 'easy', 'moves'),
      level('chapter-5/level-42', 5, 'easy', 'time'),
      level('chapter-5/level-43', 5, 'medium', 'moves'),
      level('chapter-5/level-44', 5, 'medium', 'streak'),
      level('chapter-5/level-45', 6, 'hard', 'moves', 'time'),
      level('chapter-6/level-46', 5, 'easy', 'time'),
      level('chapter-6/level-47', 5, 'medium', 'streak'),
      level('chapter-6/level-48', 6, 'hard', 'moves', 'streak'),
      level('chapter-6/level-49', 5, 'medium', 'moves'),
      level('chapter-6/level-50', 6, 'superHard', 'time', 'moves'),
    ],
  },
];
