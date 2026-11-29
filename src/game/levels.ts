import { WORLDS, type LevelConfig, type WorldConfig } from '../config/game.config';

export interface Level extends LevelConfig {
  number: number;
  world: WorldConfig;
  worldIndex: number;
  indexInWorld: number;
  imageKey: string;
  imageUrl: string;
  thumbUrl: string;
}

export const LEVELS: Level[] = WORLDS.flatMap((world, worldIndex) =>
  world.levels.map((config, indexInWorld) => {
    const number =
      WORLDS.slice(0, worldIndex).reduce((sum, w) => sum + w.levels.length, 0) + indexInWorld + 1;
    return {
      ...config,
      number,
      world,
      worldIndex,
      indexInWorld,
      imageKey: `level-${number}`,
      imageUrl: `assets/images/puzzles/${config.image}.webp`,
      thumbUrl: `assets/images/thumbnails/${config.image}.webp`,
    };
  }),
);

export const getLevel = (number: number) => LEVELS[number - 1];
export const levelsInWorld = (worldIndex: number) =>
  LEVELS.filter((l) => l.worldIndex === worldIndex);
