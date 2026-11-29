import Phaser from 'phaser';
import type { Level } from './levels';

// Puzzle pieces add frames to the shared texture, which can change its default frame.
export const FULL_IMAGE_FRAME = '__BASE';

const pending = new Map<string, Promise<void>>();

function loadImage(textures: Phaser.Textures.TextureManager, { imageKey, imageUrl }: Level) {
  if (textures.exists(imageKey)) return Promise.resolve();
  let request = pending.get(imageKey);
  if (!request) {
    const image = new Image();
    image.src = imageUrl;
    request = image
      .decode()
      .then(() => {
        if (!textures.exists(imageKey)) textures.addImage(imageKey, image);
      })
      .finally(() => pending.delete(imageKey));
    pending.set(imageKey, request);
  }
  return request;
}

/** Loads a level's full picture as a texture, freeing other puzzle pictures to keep GPU memory low. */
export async function loadLevelTexture(textures: Phaser.Textures.TextureManager, level: Level) {
  textures
    .getTextureKeys()
    .filter((key) => key.startsWith('level-') && key !== level.imageKey)
    .forEach((key) => textures.remove(key));
  await loadImage(textures, level);
}
