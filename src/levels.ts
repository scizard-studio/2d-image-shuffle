export interface Level {
  number: number;
  chapter: number;
  grid: number;
  /** Seconds allowed, or null for no time limit. */
  timeLimit: number | null;
  /** Moves allowed, or null for no move limit. */
  moveLimit: number | null;
  imageKey: string;
  imageUrl: string;
  thumbKey: string;
  thumbUrl: string;
}

const NONE = [0, 0];

// Each level is [time limit in seconds, move limit]; 0 means no limit.
const CHAPTERS = [
  { grid: 3, limits: Array(10).fill(NONE) },
  {
    grid: 4,
    limits: [
      NONE,
      NONE,
      [100, 0],
      [0, 100],
      [0, 90],
      [90, 80],
      [80, 70],
      [70, 60],
      [60, 50],
      [50, 40],
    ],
  },
  {
    grid: 5,
    limits: [
      NONE,
      [0, 150],
      [0, 137],
      [0, 124],
      [90, 0],
      [81, 111],
      [72, 99],
      [63, 86],
      [54, 73],
      [45, 60],
    ],
  },
  { grid: 3, limits: Array(10).fill(NONE) },
  { grid: 5, limits: [NONE, [0, 150], [90, 0], [68, 105], [45, 60]] },
  { grid: 6, limits: [NONE, [80, 0], [0, 200], [60, 140], [40, 80]] },
] satisfies { grid: number; limits: number[][] }[];

export const CHAPTER_COUNT = CHAPTERS.length;

export const LEVELS: Level[] = CHAPTERS.flatMap(({ grid, limits }, chapterIndex) => {
  const firstNumber = CHAPTERS.slice(0, chapterIndex).reduce((sum, c) => sum + c.limits.length, 1);
  return limits.map(([time, moves], i) => {
    const number = firstNumber + i;
    const chapter = chapterIndex + 1;
    return {
      number,
      chapter,
      grid,
      timeLimit: time || null,
      moveLimit: moves || null,
      imageKey: `level-${number}`,
      imageUrl: `assets/images/puzzles/chapter-${chapter}/level-${number}.webp`,
      thumbKey: `thumb-${number}`,
      thumbUrl: `assets/images/thumbnails/chapter-${chapter}/level-${number}.webp`,
    };
  });
});

export const levelsInChapter = (chapter: number) => LEVELS.filter((l) => l.chapter === chapter);
