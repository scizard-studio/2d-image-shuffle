/**
 * Every tunable number and the full level list live here, so balancing never requires touching
 * game logic. Times are in seconds unless the name says otherwise.
 */

export type Tier = 'easy' | 'medium' | 'hard' | 'superHard';
export type Challenge = 'moves' | 'time' | 'streak';
export type WorldId =
  'animals' | 'places' | 'food' | 'nature' | 'cities' | 'flowers' | 'ocean' | 'space';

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
  icon:
    | 'pets'
    | 'photo_camera'
    | 'restaurant'
    | 'landscape'
    | 'location_city'
    | 'local_florist'
    | 'scuba_diving'
    | 'rocket_launch';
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
  credit: LevelConfig['credit'],
  grid: number,
  tier: Tier,
  ...challenges: Challenge[]
): LevelConfig => ({ image, credit, grid, tier, challenges });

const unsplash = (author: string, photoId: string) => ({
  author,
  source: 'Unsplash',
  url: `https://unsplash.com/photos/${photoId}`,
});

// Each world follows a saw-tooth curve: easy start, hard spikes, easier rest levels after them.
// Photos are from Unsplash (free for commercial use, see unsplash.com/license).
export const WORLDS: WorldConfig[] = [
  {
    id: 'animals',
    color: '#34D399',
    icon: 'pets',
    levels: [
      level('animals/01', unsplash('Alexander Andrews', 'mEdKuPYJe1I'), 3, 'easy', 'moves'),
      level('animals/02', unsplash('Allen Y', '-7hGHJqvqmE'), 3, 'easy', 'time'),
      level('animals/03', unsplash('Anthony Parker', 'yq_wuYHC6qQ'), 3, 'medium', 'moves'),
      level('animals/04', unsplash('Tolga Ahmetler', 'r_GJCQvqhJM'), 3, 'medium', 'streak'),
      level('animals/05', unsplash('Uriel Soberanes', 'oMvtVzcFPlU'), 4, 'hard', 'moves', 'time'),
      level('animals/06', unsplash('Sofia Zubiria', 'UqB0TfIdqNE'), 3, 'easy', 'time'),
      level('animals/07', unsplash('Pedro Lastra', 'F0dmGPe2KG0'), 3, 'medium', 'streak'),
      level(
        'animals/08',
        unsplash('Andreas Rasmussen', 'Iw12lY3koDk'),
        4,
        'hard',
        'moves',
        'streak',
      ),
      level('animals/09', unsplash('Aaron Dcosta', '6Ds-wSPWkPg'), 3, 'medium', 'moves'),
      level(
        'animals/10',
        unsplash('Rendy Novantino', 'NgF--NZcUNE'),
        4,
        'superHard',
        'time',
        'moves',
      ),
    ],
  },
  {
    id: 'places',
    color: '#38BDF8',
    icon: 'photo_camera',
    levels: [
      level('places/01', unsplash('Cody Martin', 'vucMFfV3zLo'), 4, 'easy', 'moves'),
      level('places/02', unsplash('Reno Laithienne', '-WU3Xcoajis'), 4, 'easy', 'time'),
      level('places/03', unsplash('Bastien Nvs', 'SprV1eqNrqM'), 4, 'medium', 'moves'),
      level('places/04', unsplash('Shainee Fernando', 'yON4XwM70yA'), 4, 'medium', 'streak'),
      level('places/05', unsplash('Darsh Nishar', 'jj4iWf9L23w'), 4, 'hard', 'moves', 'time'),
      level('places/06', unsplash('Stefan K', 'BDopH1gn4VU'), 4, 'easy', 'time'),
      level('places/07', unsplash('Ikarovski', 'GOacMEGFKiU'), 4, 'medium', 'streak'),
      level('places/08', unsplash('Taranjeet Singh', 'yaePdLrOBUg'), 4, 'hard', 'moves', 'streak'),
      level('places/09', unsplash('Lorenzo Moschi', 'XG391m6rH_8'), 4, 'medium', 'moves'),
      level('places/10', unsplash('Saint Rambo', 'uWWK1fhxYQU'), 4, 'superHard', 'time', 'moves'),
    ],
  },
  {
    id: 'food',
    color: '#FB923C',
    icon: 'restaurant',
    levels: [
      level('food/01', unsplash('Tina Xinia', '2GmXYWJINFo'), 4, 'easy', 'moves'),
      level('food/02', unsplash('Kobby Mendez', 'q54Oxq44MZs'), 4, 'easy', 'time'),
      level('food/03', unsplash('otabek xatipov', 'Z1CvU0OLC4s'), 4, 'medium', 'moves'),
      level('food/04', unsplash('Jacob Thomas', '6jHpcBPw7i8'), 4, 'medium', 'streak'),
      level('food/05', unsplash('Victoria Shes', 'UC0HZdUitWY'), 5, 'hard', 'moves', 'time'),
      level('food/06', unsplash('Marta Filipczyk', '4KLNtB58WOM'), 4, 'easy', 'time'),
      level('food/07', unsplash('Dalya Shaya', 'N1HttWtEOLA'), 4, 'medium', 'streak'),
      level('food/08', unsplash('Victoria Shes', 'Qa29U4Crvn4'), 5, 'hard', 'moves', 'streak'),
      level('food/09', unsplash('Jenn Kosar', '9Er-MNdzrPA'), 4, 'medium', 'moves'),
      level('food/10', unsplash('Louis Hansel', '74yRjQ-cvNI'), 5, 'superHard', 'time', 'moves'),
    ],
  },
  {
    id: 'nature',
    color: '#2DD4BF',
    icon: 'landscape',
    levels: [
      level('nature/01', unsplash('Ilaria Ghidini', 'ewTaNrHFA8U'), 5, 'easy', 'moves'),
      level('nature/02', unsplash('Allyson Beaucourt', 'uOtPQtKI_A8'), 5, 'easy', 'time'),
      level('nature/03', unsplash('Pierre Jeanneret', '31tKH3GvNv4'), 5, 'medium', 'moves'),
      level('nature/04', unsplash('Daniel Angele', 'Joo3UBw789Q'), 5, 'medium', 'streak'),
      level('nature/05', unsplash('Ignacio Aguilar', 'PK32VXa8LGM'), 5, 'hard', 'moves', 'time'),
      level('nature/06', unsplash('Valeria V', 'dakItU3C21M'), 5, 'easy', 'time'),
      level('nature/07', unsplash('ConfinedRiley', 'mIj8Cn3oNDg'), 5, 'medium', 'streak'),
      level('nature/08', unsplash('Tobias Reich', 'dIM_BYbc-ek'), 5, 'hard', 'moves', 'streak'),
      level('nature/09', unsplash('ConfinedRiley', 'M3xLvw72-yw'), 5, 'medium', 'moves'),
      level('nature/10', unsplash('Jakub David', 'LFXkYwPDM8I'), 5, 'superHard', 'time', 'moves'),
    ],
  },
  {
    id: 'cities',
    color: '#818CF8',
    icon: 'location_city',
    levels: [
      level('cities/01', unsplash('Evgeniy Beloshytskiy', '1L_9cpgkq98'), 5, 'easy', 'moves'),
      level('cities/02', unsplash('Rafael Peier', 'qwA3yIvKltA'), 5, 'easy', 'time'),
      level('cities/03', unsplash('Robert Bye', 'WTPp4wgourk'), 5, 'medium', 'moves'),
      level('cities/04', unsplash('Bruno Martins', 'GkZvxVsHYWw'), 5, 'medium', 'streak'),
      level('cities/05', unsplash('Silas Baisch', 'aKqlqSwv4iI'), 6, 'hard', 'moves', 'time'),
      level('cities/06', unsplash('Mehmet Uzut', 'x2LHkofyOoY'), 5, 'easy', 'time'),
      level('cities/07', unsplash('Samielle Støyl', 'Uku9y1zoYSY'), 5, 'medium', 'streak'),
      level('cities/08', unsplash('Nevischi', 'eW3Alm2dRgE'), 6, 'hard', 'moves', 'streak'),
      level('cities/09', unsplash('Rina Kemppainen', 'DsBM6FUYRms'), 5, 'medium', 'moves'),
      level(
        'cities/10',
        unsplash('Samielle Støyl', 'vGj2KTO3ig0'),
        6,
        'superHard',
        'time',
        'moves',
      ),
    ],
  },
  {
    id: 'flowers',
    color: '#F472B6',
    icon: 'local_florist',
    levels: [
      level('flowers/01', unsplash('Aamir Ahmad', 'Jk_RWcb8fXg'), 5, 'easy', 'moves'),
      level('flowers/02', unsplash('Gaku Suyama', '-phfZCzd2SQ'), 5, 'easy', 'time'),
      level('flowers/03', unsplash('Dan Mall', 'AMGmK7a-MQ0'), 5, 'medium', 'moves'),
      level('flowers/04', unsplash('Jean Carlo Emer', '3U7SJ2YRDcs'), 5, 'medium', 'streak'),
      level('flowers/05', unsplash('LanFeng', 'oi9iEi79sqQ'), 6, 'hard', 'moves', 'time'),
      level('flowers/06', unsplash('Victor Malyushev', 'w_N-XCjiM0o'), 5, 'easy', 'time'),
      level('flowers/07', unsplash('HANVIN CHEONG', 'JhHpZbfTCKs'), 5, 'medium', 'streak'),
      level(
        'flowers/08',
        unsplash('Carlita Benazito', 'vnd50_tpkqg'),
        6,
        'hard',
        'moves',
        'streak',
      ),
      level('flowers/09', unsplash('Zhang Yi', 'oJihxfeggDs'), 5, 'medium', 'moves'),
      level('flowers/10', unsplash('Zhang Yi', 'MXa5vxT_OV4'), 6, 'superHard', 'time', 'moves'),
    ],
  },
  {
    id: 'ocean',
    color: '#22D3EE',
    icon: 'scuba_diving',
    levels: [
      level('ocean/01', unsplash('David Clode', 'NmDsbpbeO60'), 5, 'easy', 'moves'),
      level('ocean/02', unsplash('Josh Miller', 'AEZEx7encQs'), 5, 'easy', 'time'),
      level('ocean/03', unsplash('David Clode', 'BkGivh8SXOU'), 5, 'medium', 'moves'),
      level('ocean/04', unsplash('Jannet Serhan', 'G4sk0CjA8Rc'), 5, 'medium', 'streak'),
      level(
        'ocean/05',
        unsplash('Pascal van de Vendel', 'CNdMGaVEozQ'),
        6,
        'hard',
        'moves',
        'time',
      ),
      level('ocean/06', unsplash('Florian Olivo', 'GVe30cQ8CWU'), 5, 'easy', 'time'),
      level('ocean/07', unsplash('Tandya Rachmat', 'LJvopOmosa4'), 6, 'medium', 'streak'),
      level(
        'ocean/08',
        unsplash('Pascal van de Vendel', '9ByCv8zGaCA'),
        6,
        'hard',
        'moves',
        'streak',
      ),
      level('ocean/09', unsplash('Chris Hardy', 'k0oEJG6KouY'), 5, 'medium', 'moves'),
      level('ocean/10', unsplash('Nuno Alves', 'sr12AZDzi9o'), 6, 'superHard', 'time', 'moves'),
    ],
  },
  {
    id: 'space',
    color: '#C084FC',
    icon: 'rocket_launch',
    levels: [
      level('space/01', unsplash('Daniel Olah', 'HNkgPFBShSw'), 6, 'easy', 'moves'),
      level('space/02', unsplash('Kartik', '6yP6rExNq8s'), 6, 'easy', 'time'),
      level('space/03', unsplash('Sheng Hu', 'Aym7BxGehYo'), 6, 'medium', 'moves'),
      level('space/04', unsplash('Aron Visuals', 'Gk0HKcqv6M0'), 6, 'medium', 'streak'),
      level('space/05', unsplash('Aron Visuals', 'YzweiofnOBo'), 6, 'hard', 'moves', 'time'),
      level('space/06', unsplash('Aron Visuals', 'exZKFlP5jZA'), 6, 'easy', 'time'),
      level('space/07', unsplash('David Becker', '5_lSZqM4nMM'), 6, 'medium', 'streak'),
      level('space/08', unsplash('Paris Bilal', 'rNfHSL930JM'), 6, 'hard', 'moves', 'streak'),
      level('space/09', unsplash('Aron Visuals', 'GdP2aN8GS7k'), 6, 'medium', 'moves'),
      level('space/10', unsplash('David Docil', 'VA7oK-OCj9g'), 7, 'superHard', 'time', 'moves'),
    ],
  },
];
