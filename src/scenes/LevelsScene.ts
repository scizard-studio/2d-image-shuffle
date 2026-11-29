import Phaser from 'phaser';
import { CHAPTER_COUNT, levelsInChapter } from '../levels';
import { sfx } from '../audio/sfx';
import { progress } from '../progress';
import { FULL_IMAGE_FRAME, useLevelImages } from '../ui/levelImages';
import { COLORS, FONT } from '../ui/theme';
import { createButton, createTitle, restartOnResize } from '../ui/widgets';

const COLUMNS = 3;
const ROWS = 4;
const GAP = 20;
const IMAGE_ASPECT = 1264 / 848;

export class LevelsScene extends Phaser.Scene {
  constructor() {
    super('Levels');
  }

  create(data: { chapter?: number }) {
    const chapter = data.chapter ?? progress.latestUnlocked.chapter;
    const levels = levelsInChapter(chapter);
    const { width, height } = this.scale;

    createTitle(this, 80, `Chapter ${chapter}`, 56);
    const showChapter = (target: number) => this.scene.restart({ chapter: target });
    if (chapter > 1) createButton(this, 70, 80, '<', () => showChapter(chapter - 1), 88, 88);
    if (chapter < CHAPTER_COUNT) {
      createButton(this, width - 70, 80, '>', () => showChapter(chapter + 1), 88, 88);
    }
    createButton(this, width / 2, height - 80, 'Home', () => this.scene.start('Home'), 300, 88);

    const top = 150;
    const availableHeight = height - top - 150;
    const thumbWidth = Math.min(
      (width - GAP * (COLUMNS + 1)) / COLUMNS,
      (availableHeight - GAP * (ROWS - 1)) / ROWS / IMAGE_ASPECT,
    );
    const thumbHeight = thumbWidth * IMAGE_ASPECT;
    const gridWidth = COLUMNS * thumbWidth + (COLUMNS - 1) * GAP;
    const left = (width - gridWidth) / 2 + thumbWidth / 2;

    const loading = this.add
      .text(width / 2, height / 2, 'Loading…', {
        fontFamily: FONT,
        fontSize: 36,
        color: COLORS.muted,
      })
      .setOrigin(0.5);

    useLevelImages(this, levels, () => {
      loading.destroy();
      levels.forEach((level, i) => {
        const x = left + (i % COLUMNS) * (thumbWidth + GAP);
        const y = top + thumbHeight / 2 + Math.floor(i / COLUMNS) * (thumbHeight + GAP);
        const thumb = this.add
          .image(x, y, level.imageKey, FULL_IMAGE_FRAME)
          .setDisplaySize(thumbWidth, thumbHeight);

        if (progress.isUnlocked(level.number)) {
          thumb.setInteractive({ useHandCursor: true });
          thumb.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => {
            sfx.click();
            this.scene.start('Game', { level: level.number });
          });
        } else {
          this.add.rectangle(x, y, thumbWidth, thumbHeight, COLORS.overlay, 0.65);
          this.add.text(x, y, '🔒', { fontSize: Math.round(thumbWidth * 0.3) }).setOrigin(0.5);
        }

        this.add
          .text(x, y + thumbHeight / 2 - 8, String(level.number), {
            fontFamily: FONT,
            fontSize: Math.round(thumbWidth * 0.18),
            color: COLORS.text,
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 6,
          })
          .setOrigin(0.5, 1);
      });
    });

    restartOnResize(this, () => ({ chapter }));
  }
}
