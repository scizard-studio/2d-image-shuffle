import Phaser from 'phaser';
import { CHAPTER_COUNT, levelsInChapter } from '../levels';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import { progress } from '../progress';
import { COLORS, FONT } from '../ui/theme';
import { createButton, createHeader, restartOnResize } from '../ui/widgets';

const COLUMNS = 3;
const ROWS = 4;
const GAP = 20;
const IMAGE_ASPECT = 1264 / 848;
const FOOTER_Y_OFFSET = 80;
const DOT_RADIUS = 10;
const DOT_SPACING = 36;
const SWIPE_DISTANCE = 80;
const TAP_TOLERANCE = 20;

export class LevelsScene extends Phaser.Scene {
  constructor() {
    super('Levels');
  }

  create(data: { chapter?: number }) {
    const chapter = data.chapter ?? progress.latestUnlocked.chapter;
    const levels = levelsInChapter(chapter);
    music.play('menu');
    const { width, height } = this.scale;

    createHeader(this, `Chapter ${chapter}`, {
      label: '<',
      onClick: () => this.scene.start('Home'),
    });
    this.createChapterNavigation(chapter);

    const top = 150;
    const availableHeight = height - top - 150;
    const thumbWidth = Math.min(
      (width - GAP * (COLUMNS + 1)) / COLUMNS,
      (availableHeight - GAP * (ROWS - 1)) / ROWS / IMAGE_ASPECT,
    );
    const thumbHeight = thumbWidth * IMAGE_ASPECT;
    const gridWidth = COLUMNS * thumbWidth + (COLUMNS - 1) * GAP;
    const left = (width - gridWidth) / 2 + thumbWidth / 2;

    levels.forEach((level, i) => {
      const x = left + (i % COLUMNS) * (thumbWidth + GAP);
      const y = top + thumbHeight / 2 + Math.floor(i / COLUMNS) * (thumbHeight + GAP);
      const thumb = this.add.image(x, y, level.thumbKey).setDisplaySize(thumbWidth, thumbHeight);

      if (progress.isUnlocked(level.number)) {
        thumb.setInteractive({ useHandCursor: true });
        thumb.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, (pointer: Phaser.Input.Pointer) => {
          if (dragDistance(pointer) > TAP_TOLERANCE) return;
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

    restartOnResize(this, () => ({ chapter }));
  }

  private createChapterNavigation(chapter: number) {
    const { width, height } = this.scale;
    const y = height - FOOTER_Y_OFFSET;
    const showChapter = (target: number) => {
      if (target >= 1 && target <= CHAPTER_COUNT) this.scene.restart({ chapter: target });
    };

    const dotsLeft = width / 2 - ((CHAPTER_COUNT - 1) * DOT_SPACING) / 2;
    for (let i = 1; i <= CHAPTER_COUNT; i++) {
      this.add.circle(
        dotsLeft + (i - 1) * DOT_SPACING,
        y,
        DOT_RADIUS,
        i === chapter ? COLORS.button : COLORS.barTrack,
      );
    }

    const arrowOffset = (CHAPTER_COUNT * DOT_SPACING) / 2 + 80;
    if (chapter > 1) {
      createButton(this, width / 2 - arrowOffset, y, '<', () => showChapter(chapter - 1), 88, 88);
    }
    if (chapter < CHAPTER_COUNT) {
      createButton(this, width / 2 + arrowOffset, y, '>', () => showChapter(chapter + 1), 88, 88);
    }

    this.input.on(Phaser.Input.Events.POINTER_UP, (pointer: Phaser.Input.Pointer) => {
      const dx = pointer.upX - pointer.downX;
      const dy = pointer.upY - pointer.downY;
      if (Math.abs(dx) < SWIPE_DISTANCE || Math.abs(dx) < Math.abs(dy)) return;
      const target = chapter + (dx < 0 ? 1 : -1);
      if (target < 1 || target > CHAPTER_COUNT) return;
      sfx.click();
      showChapter(target);
    });
  }
}

const dragDistance = (pointer: Phaser.Input.Pointer) =>
  Phaser.Math.Distance.Between(pointer.downX, pointer.downY, pointer.upX, pointer.upY);
