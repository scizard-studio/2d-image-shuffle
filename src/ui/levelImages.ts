import Phaser from 'phaser';
import type { Level } from '../levels';

const pending = new Map<string, Promise<void>>();

// Phaser's scene loader is reset when a scene restarts while downloads still land afterwards,
// so puzzle images use a shared loader that de-duplicates requests across scenes.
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

// Full-size puzzle images use a lot of GPU memory, so only the images the current scene needs are kept.
export function useLevelImages(scene: Phaser.Scene, levels: Level[], onReady: () => void) {
  let active = true;
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => (active = false));

  const needed = new Set(levels.map((l) => l.imageKey));
  scene.textures
    .getTextureKeys()
    .filter((key) => key.startsWith('level-') && !needed.has(key))
    .forEach((key) => scene.textures.remove(key));

  Promise.all(levels.map((level) => loadImage(scene.textures, level))).then(
    () => active && onReady(),
    (error: unknown) => console.error('Failed to load puzzle images', error),
  );
}

// Puzzle pieces add frames to the shared texture, which can change its default frame.
export const FULL_IMAGE_FRAME = '__BASE';
