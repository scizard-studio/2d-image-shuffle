import Phaser from 'phaser';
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
    let picturesDownloaded = 0;
    const total = LEVELS.length * 2;
    const update = () => draw((thumbnailsLoaded + picturesDownloaded) / total);

    // Full pictures are only downloaded into the browser cache here; they are decoded per level
    // to keep GPU memory low. Failures are ignored because the game scene loads them on demand.
    const downloads = Promise.all(
      LEVELS.map((level) =>
        fetch(level.imageUrl)
          .then((response) => response.blob())
          .catch(() => undefined)
          .finally(() => {
            picturesDownloaded++;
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
