export interface Level {
  number: number;
  chapter: number;
  grid: number;
  imageKey: string;
  imageUrl: string;
  thumbKey: string;
  thumbUrl: string;
}

const CHAPTERS = [
  { levels: 10, grid: 3 },
  { levels: 10, grid: 4 },
  { levels: 10, grid: 5 },
  { levels: 10, grid: 3 },
  { levels: 5, grid: 5 },
  { levels: 5, grid: 6 },
];

export const CHAPTER_COUNT = CHAPTERS.length;

export const LEVELS: Level[] = CHAPTERS.flatMap(({ levels, grid }, chapterIndex) => {
  const firstNumber = CHAPTERS.slice(0, chapterIndex).reduce((sum, c) => sum + c.levels, 1);
  return Array.from({ length: levels }, (_, i) => {
    const number = firstNumber + i;
    const chapter = chapterIndex + 1;
    return {
      number,
      chapter,
      grid,
      imageKey: `level-${number}`,
      imageUrl: `assets/images/puzzles/chapter-${chapter}/level-${number}.webp`,
      thumbKey: `thumb-${number}`,
      thumbUrl: `assets/images/thumbnails/chapter-${chapter}/level-${number}.webp`,
    };
  });
});

export const levelsInChapter = (chapter: number) => LEVELS.filter((l) => l.chapter === chapter);
