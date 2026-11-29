import Phaser from 'phaser';
import { CONFIG } from '../config/game.config';
import { sfx } from '../audio/sfx';
import type { SwapPuzzle } from '../puzzle/SwapPuzzle';
import { FULL_IMAGE_FRAME } from './levelImages';
import type { Level } from './levels';

export const BACKGROUND_COLOR = 0x0f131e;
const SPARKLE_TEXTURE = 'sparkle';
const FAIL_TINT = 0x7a7f8f;
const SIDES = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const;

export interface BoardHandlers {
  canInteract(): boolean;
  onFirstTouch(): void;
  /** A move was applied to the puzzle; called on drop, before the snap animation. */
  onMove(placedCorrectTile: boolean): void;
  onSettled(solved: boolean): void;
  onReady(): void;
}

export interface BoardSetup {
  level: Level;
  puzzle: SwapPuzzle;
  handlers: BoardHandlers;
  /** Board area in canvas pixels. */
  area: Phaser.Geom.Rectangle;
}

interface Drag {
  pointerId: number;
  group: number[];
  startX: number;
  startY: number;
  startPositions: { x: number; y: number }[];
}

export class BoardScene extends Phaser.Scene {
  private setup!: BoardSetup;
  private frame!: Phaser.GameObjects.Container;
  private board!: Phaser.GameObjects.Container;
  private pieces: Phaser.GameObjects.Image[] = [];
  private baseScales: { x: number; y: number }[] = [];
  private corners!: Phaser.GameObjects.Graphics;
  private flashes!: Phaser.GameObjects.Graphics;
  private peekImage!: Phaser.GameObjects.Image;
  private sparkles!: Phaser.GameObjects.Particles.ParticleEmitter;
  private pieceWidth = 0;
  private pieceHeight = 0;
  private drag: Drag | null = null;
  private busy = true;
  private fitScale = 1;

  constructor() {
    super('Board');
  }

  init(setup: BoardSetup) {
    this.setup = setup;
    this.pieces = [];
    this.baseScales = [];
    this.drag = null;
    this.busy = true;
  }

  create() {
    const { level, puzzle } = this.setup;
    const texture = this.textures.get(level.imageKey);
    const { width, height } = texture.getSourceImage();
    this.pieceWidth = width / level.grid;
    this.pieceHeight = height / level.grid;

    this.board = this.add.container(-width / 2, -height / 2);
    this.frame = this.add.container(0, 0, [this.board]);

    for (let piece = 0; piece < level.grid * level.grid; piece++) {
      const col = piece % level.grid;
      const row = Math.floor(piece / level.grid);
      const x0 = Math.round(col * this.pieceWidth);
      const y0 = Math.round(row * this.pieceHeight);
      if (!texture.has(String(piece))) {
        texture.add(
          piece,
          0,
          x0,
          y0,
          Math.round((col + 1) * this.pieceWidth) - x0,
          Math.round((row + 1) * this.pieceHeight) - y0,
        );
      }
      const image = this.add
        .image((col + 0.5) * this.pieceWidth, (row + 0.5) * this.pieceHeight, level.imageKey, piece)
        .setDisplaySize(this.pieceWidth, this.pieceHeight)
        .setInteractive({ useHandCursor: true });
      image.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, (pointer: Phaser.Input.Pointer) =>
        this.startDrag(piece, pointer),
      );
      this.board.add(image);
      this.pieces.push(image);
      this.baseScales.push({ x: image.scaleX, y: image.scaleY });
    }

    if (!this.textures.exists(SPARKLE_TEXTURE)) {
      const graphics = this.make.graphics({}, false);
      graphics.fillStyle(0xffffff).fillCircle(8, 8, 8);
      graphics.generateTexture(SPARKLE_TEXTURE, 16, 16);
      graphics.destroy();
    }
    this.sparkles = this.add.particles(0, 0, SPARKLE_TEXTURE, {
      speed: { min: 120, max: 420 },
      scale: { start: 1.6, end: 0 },
      lifespan: { min: 400, max: 800 },
      tint: [0xffe9a8, 0xf5a623, 0xffffff],
      blendMode: Phaser.BlendModes.ADD,
      emitting: false,
    });

    this.corners = this.add.graphics();
    this.flashes = this.add.graphics();
    this.peekImage = this.add
      .image(width / 2, height / 2, level.imageKey, FULL_IMAGE_FRAME)
      .setAlpha(0)
      .setVisible(false);
    this.board.add([this.corners, this.flashes, this.sparkles, this.peekImage]);

    this.input.on(Phaser.Input.Events.POINTER_MOVE, this.onPointerMove, this);
    this.input.on(Phaser.Input.Events.POINTER_UP, this.onPointerUp, this);
    this.input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, this.onPointerUp, this);

    this.layout(this.setup.area);
    this.playIntro(puzzle);
  }

  layout(area: Phaser.Geom.Rectangle) {
    this.setup.area = area;
    if (!this.frame) return;
    const width = this.pieceWidth * this.setup.level.grid;
    const height = this.pieceHeight * this.setup.level.grid;
    this.fitScale = Math.min(area.width / width, area.height / height);
    this.frame.setScale(this.fitScale).setPosition(area.centerX, area.centerY);
  }

  /** Shows the whole photo briefly, then deals the tiles into their shuffled spots. */
  private playIntro(puzzle: SwapPuzzle) {
    this.drawShapes();
    this.time.delayedCall(CONFIG.board.revealMs, () => {
      sfx.whoosh();
      this.tweens.add({
        targets: this.pieces,
        x: (_: unknown, __: string, ___: unknown, i: number) =>
          this.cellCenter(puzzle.cellOfPiece[i]).x,
        y: (_: unknown, __: string, ___: unknown, i: number) =>
          this.cellCenter(puzzle.cellOfPiece[i]).y,
        duration: CONFIG.board.shuffleMs,
        delay: (_: unknown, __: string, ___: unknown, i: number) => (i % 7) * 25,
        ease: Phaser.Math.Easing.Back.Out,
        onStart: () => this.corners.clear(),
        onComplete: () => {
          this.busy = false;
          this.drawShapes();
          this.setup.handlers.onReady();
        },
      });
    });
  }

  peek(durationMs: number) {
    this.peekImage.setVisible(true);
    this.board.bringToTop(this.peekImage);
    this.tweens.killTweensOf(this.peekImage);
    this.tweens.chain({
      targets: this.peekImage,
      tweens: [
        { alpha: 1, duration: 180 },
        { alpha: 1, duration: Math.max(0, durationMs - 360) },
        { alpha: 0, duration: 180, onComplete: () => this.peekImage.setVisible(false) },
      ],
    });
  }

  get peeking() {
    return this.peekImage.visible;
  }

  /** Cancels any drag, then shakes and greys out the board. */
  showFail() {
    this.cancelDrag();
    this.pieces.forEach((p) => p.setTint(FAIL_TINT));
    const shake = CONFIG.juice.failShakePx / this.fitScale;
    this.tweens.add({
      targets: this.board,
      x: this.board.x + shake,
      duration: 50,
      yoyo: true,
      repeat: 4,
      ease: Phaser.Math.Easing.Sine.InOut,
    });
  }

  clearFail() {
    this.pieces.forEach((p) => p.clearTint());
  }

  showWin() {
    this.corners.clear();
    this.pieces.forEach((p) => p.setCrop());
    const { width, height } = this.textures.get(this.setup.level.imageKey).getSourceImage();
    for (let i = 0; i < 4; i++) {
      this.time.delayedCall(i * 120, () =>
        this.sparkles.explode(
          CONFIG.juice.sparkleCount * 2,
          Phaser.Math.Between(0, width),
          Phaser.Math.Between(0, height),
        ),
      );
    }
    this.tweens.chain({
      targets: this.frame,
      tweens: [
        {
          scale: this.fitScale * CONFIG.juice.winPunchScale,
          duration: 140,
          ease: Phaser.Math.Easing.Cubic.Out,
        },
        { scale: this.fitScale, duration: 480, ease: Phaser.Math.Easing.Back.Out },
      ],
    });
  }

  private startDrag(piece: number, pointer: Phaser.Input.Pointer) {
    if (this.drag || this.busy || this.peeking || !this.setup.handlers.canInteract()) return;
    this.setup.handlers.onFirstTouch();
    const group = this.setup.puzzle.groupOf(piece);
    group.forEach((p) => this.board.bringToTop(this.pieces[p]));
    this.drawShapes(new Set(group));
    sfx.lift();
    this.drag = {
      pointerId: pointer.id,
      group,
      startX: pointer.x,
      startY: pointer.y,
      startPositions: group.map((p) => ({ x: this.pieces[p].x, y: this.pieces[p].y })),
    };
  }

  private onPointerMove(pointer: Phaser.Input.Pointer) {
    if (!this.drag || pointer.id !== this.drag.pointerId) return;
    const dx = (pointer.x - this.drag.startX) / this.fitScale;
    const dy = (pointer.y - this.drag.startY) / this.fitScale;
    const { group, startPositions } = this.drag;
    group.forEach((p, i) =>
      this.pieces[p].setPosition(startPositions[i].x + dx, startPositions[i].y + dy),
    );
  }

  private onPointerUp(pointer: Phaser.Input.Pointer) {
    if (!this.drag || pointer.id !== this.drag.pointerId) return;
    const { group } = this.drag;
    this.drag = null;
    const { puzzle, level, handlers } = this.setup;

    const anchor = this.pieces[group[0]];
    const col = Phaser.Math.Clamp(Math.floor(anchor.x / this.pieceWidth), 0, level.grid - 1);
    const row = Phaser.Math.Clamp(Math.floor(anchor.y / this.pieceHeight), 0, level.grid - 1);
    const wasInPlace = this.pieces.map((_, p) => puzzle.isInPlace(p));
    const linksBefore = puzzle.linkCount();
    const moved = puzzle.moveGroup(group, row * level.grid + col);
    if (!moved) {
      sfx.bump();
      this.animateTo(group, () => this.drawShapes());
      return;
    }

    sfx.drop();
    const newlyPlaced = moved.filter((p) => puzzle.isInPlace(p) && !wasInPlace[p]);
    handlers.onMove(newlyPlaced.length > 0);
    const joined = puzzle.linkCount() > linksBefore;

    this.animateTo(moved, () => {
      this.drawShapes();
      const progress = puzzle.linkCount() / puzzle.maxLinks;
      if (newlyPlaced.length) this.flashTiles(newlyPlaced);
      if (puzzle.isSolved()) {
        handlers.onSettled(true);
        return;
      }
      if (joined) {
        sfx.join(progress);
        this.celebrateJoin(puzzle.groupOf(group[0]));
      } else if (newlyPlaced.length) {
        sfx.correct(puzzle.correctCount() / this.pieces.length);
      }
      handlers.onSettled(false);
    });
  }

  private cancelDrag() {
    if (!this.drag) return;
    const { group } = this.drag;
    this.drag = null;
    this.animateTo(group, () => this.drawShapes());
  }

  private animateTo(pieces: number[], onComplete: () => void) {
    this.busy = true;
    this.tweens.add({
      targets: pieces.map((p) => this.pieces[p]),
      x: (_: unknown, __: string, ___: unknown, i: number) =>
        this.cellCenter(this.setup.puzzle.cellOfPiece[pieces[i]]).x,
      y: (_: unknown, __: string, ___: unknown, i: number) =>
        this.cellCenter(this.setup.puzzle.cellOfPiece[pieces[i]]).y,
      duration: CONFIG.board.snapMs,
      ease: Phaser.Math.Easing.Cubic.Out,
      onComplete: () => {
        this.busy = false;
        onComplete();
      },
    });
  }

  private celebrateJoin(group: number[]) {
    const targets = group.map((p) => this.pieces[p]);
    const { joinPunchScale, sparkleCount } = CONFIG.juice;
    this.tweens.add({
      targets,
      scaleX: (_: unknown, __: string, ___: unknown, i: number) =>
        this.baseScales[group[i]].x * joinPunchScale,
      scaleY: (_: unknown, __: string, ___: unknown, i: number) =>
        this.baseScales[group[i]].y * joinPunchScale,
      duration: 110,
      yoyo: true,
      ease: Phaser.Math.Easing.Cubic.Out,
    });
    const x = targets.reduce((sum, p) => sum + p.x, 0) / targets.length;
    const y = targets.reduce((sum, p) => sum + p.y, 0) / targets.length;
    this.sparkles.explode(sparkleCount, x, y);
  }

  private flashTiles(pieces: number[]) {
    this.flashes.clear().fillStyle(0xffffff, 1);
    for (const piece of pieces) {
      const { x, y } = this.cellCenter(this.setup.puzzle.cellOfPiece[piece]);
      this.flashes.fillRect(
        x - this.pieceWidth / 2,
        y - this.pieceHeight / 2,
        this.pieceWidth,
        this.pieceHeight,
      );
    }
    this.board.bringToTop(this.flashes);
    this.tweens.killTweensOf(this.flashes);
    this.flashes.setAlpha(0.45);
    this.tweens.add({
      targets: this.flashes,
      alpha: 0,
      duration: 320,
      ease: Phaser.Math.Easing.Cubic.Out,
    });
  }

  private cellCenter(cell: number) {
    const grid = this.setup.level.grid;
    return {
      x: ((cell % grid) + 0.5) * this.pieceWidth,
      y: (Math.floor(cell / grid) + 0.5) * this.pieceHeight,
    };
  }

  /**
   * Unjoined tile edges are cropped to leave a gap and their outer corners are rounded by
   * painting background-coloured corner wedges; joined edges stay flush so groups look seamless.
   * Tiles being dragged keep square corners.
   */
  private drawShapes(exclude = new Set<number>()) {
    const { puzzle } = this.setup;
    const gap = this.pieceWidth * CONFIG.board.gap;
    const radius = this.pieceWidth * CONFIG.board.cornerRadius;
    this.corners.clear().fillStyle(BACKGROUND_COLOR, 1);
    this.board.bringToTop(this.corners);

    this.pieces.forEach((image, piece) => {
      const [right, left, bottom, top] = SIDES.map(([dx, dy]) => puzzle.isLinked(piece, dx, dy));
      const frameWidth = image.frame.width;
      const frameHeight = image.frame.height;
      const inset = (gap / 2) * (frameWidth / this.pieceWidth);
      const cropLeft = left ? 0 : inset;
      const cropTop = top ? 0 : inset;
      image.setCrop(
        cropLeft,
        cropTop,
        frameWidth - cropLeft - (right ? 0 : inset),
        frameHeight - cropTop - (bottom ? 0 : inset),
      );
      if (exclude.has(piece)) return;

      const { x, y } = this.cellCenter(puzzle.cellOfPiece[piece]);
      const x0 = x - this.pieceWidth / 2 + (left ? 0 : gap / 2);
      const y0 = y - this.pieceHeight / 2 + (top ? 0 : gap / 2);
      const x1 = x + this.pieceWidth / 2 - (right ? 0 : gap / 2);
      const y1 = y + this.pieceHeight / 2 - (bottom ? 0 : gap / 2);
      if (!top && !left) this.corner(x0, y0, 1, 1, radius);
      if (!top && !right) this.corner(x1, y0, -1, 1, radius);
      if (!bottom && !left) this.corner(x0, y1, 1, -1, radius);
      if (!bottom && !right) this.corner(x1, y1, -1, -1, radius);
    });
  }

  /** Paints the wedge between a square corner at (x, y) and a rounded corner of the given radius. */
  private corner(x: number, y: number, dirX: 1 | -1, dirY: 1 | -1, radius: number) {
    const g = this.corners;
    const steps = 6;
    g.beginPath();
    g.moveTo(x, y);
    for (let i = 0; i <= steps; i++) {
      const angle = (i / steps) * (Math.PI / 2);
      g.lineTo(
        x + dirX * radius * (1 - Math.sin(angle)),
        y + dirY * radius * (1 - Math.cos(angle)),
      );
    }
    g.closePath();
    g.fillPath();
  }
}
