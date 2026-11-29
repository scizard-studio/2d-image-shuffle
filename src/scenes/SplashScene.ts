import Phaser from 'phaser';
import { MUSIC_TRACKS } from '../audio/music';
import { LEVELS } from '../levels';
import { COLORS } from '../ui/theme';
import { createTitle } from '../ui/widgets';

const BAR_WIDTH = 440;
const BAR_HEIGHT = 24;

export class SplashScene extends Phaser.Scene {
  constructor() {
    super('Splash');
  }

  create() {
    const { width, height } = this.scale;
    createTitle(this, height * 0.4, 'Fairytale\nAdventure', 84);

    const barX = (width - BAR_WIDTH) / 2;
    const barY = height * 0.62;
    const bar = this.add.graphics();
    const draw = (progress: number) =>
      bar
        .clear()
        .fillStyle(COLORS.barTrack)
        .fillRoundedRect(barX, barY, BAR_WIDTH, BAR_HEIGHT, BAR_HEIGHT / 2)
        .fillStyle(COLORS.button)
        .fillRoundedRect(
          barX,
          barY,
          Math.max(BAR_HEIGHT, BAR_WIDTH * progress),
          BAR_HEIGHT,
          BAR_HEIGHT / 2,
        );
    draw(0);

    let thumbnailsLoaded = 0;
    let filesDownloaded = 0;
    const downloadUrls = [...LEVELS.map((l) => l.imageUrl), ...Object.values(MUSIC_TRACKS)];
    const total = LEVELS.length + downloadUrls.length;
    const update = () => draw((thumbnailsLoaded + filesDownloaded) / total);

    // Full pictures and music are only downloaded into the browser cache here. Pictures are decoded
    // per level to keep GPU memory low; failures are ignored because they also load on demand.
    const downloads = Promise.all(
      downloadUrls.map((url) =>
        fetch(url)
          .then((response) => response.blob())
          .catch(() => undefined)
          .finally(() => {
            filesDownloaded++;
            update();
          }),
      ),
    );

    const thumbnails = new Promise<void>((resolve) => {
      LEVELS.forEach((level) => this.load.image(level.thumbKey, level.thumbUrl));
      this.load.on(Phaser.Loader.Events.FILE_COMPLETE, () => {
        thumbnailsLoaded++;
        update();
      });
      this.load.once(Phaser.Loader.Events.COMPLETE, () => resolve());
      this.load.start();
    });

    void Promise.all([downloads, thumbnails]).then(() => this.scene.start('Home'));
  }
}
