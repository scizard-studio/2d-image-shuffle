import Phaser from 'phaser';
import { LEVELS, type Level } from '../levels';
import { sfx } from '../audio/sfx';
import { progress } from '../progress';
import { SwapPuzzle, type MovePlan } from '../puzzle/SwapPuzzle';
import { FULL_IMAGE_FRAME, useLevelImages } from '../ui/levelImages';
import { COLORS, FONT } from '../ui/theme';
import { createButton, createHeader, createTitle } from '../ui/widgets';

const HEADER_HEIGHT = 190;
const FOOTER_HEIGHT = 170;
const SNAP_DURATION = 180;
const TIME_WARNING_SECONDS = 10;
const MOVES_WARNING = 5;
const PAUSE_DEPTH = 10;
const PREVIEW_COLOR = 0xffe9a8;
const GHOST_ALPHA = 0.55;

type Outcome = 'playing' | 'won' | 'outOfTime' | 'outOfMoves';

interface Drag {
  pointerId: number;
  group: number[];
  startX: number;
  startY: number;
  startPositions: { x: number; y: number }[];
}

export class GameScene extends Phaser.Scene {
  private level!: Level;
  private puzzle!: SwapPuzzle;
  private boardFrame!: Phaser.GameObjects.Container;
  private board!: Phaser.GameObjects.Container;
  private pieces: Phaser.GameObjects.Image[] = [];
  private seams!: Phaser.GameObjects.Graphics;
  private landingPreview!: Phaser.GameObjects.Graphics;
  private ghosts!: Phaser.GameObjects.Container;
  private previewKey = '';
  private peekImage!: Phaser.GameObjects.Image;
  private pieceWidth = 0;
  private pieceHeight = 0;
  private drag: Drag | null = null;
  private busy = false;
  private ready = false;
  private hud: Phaser.GameObjects.GameObject[] = [];
  private statsText: Phaser.GameObjects.Text | null = null;
  private outcome: Outcome = 'playing';
  private timerStarted = false;
  private paused = false;
  private timeLeftMs = 0;
  private movesLeft = 0;

  constructor() {
    super('Game');
  }

  create(data: { level: number }) {
    this.level = LEVELS[data.level - 1];
    this.pieces = [];
    this.previewKey = '';
    this.drag = null;
    this.busy = false;
    this.ready = false;
    this.hud = [];
    this.statsText = null;
    this.outcome = 'playing';
    this.timerStarted = false;
    this.paused = false;
    this.timeLeftMs = (this.level.timeLimit ?? 0) * 1000;
    this.movesLeft = this.level.moveLimit ?? 0;

    useLevelImages(this, [this.level], () => {
      this.buildBoard();
      this.ready = true;
      this.layout();
    });

    this.input.on(Phaser.Input.Events.POINTER_MOVE, this.onPointerMove, this);
    this.input.on(Phaser.Input.Events.POINTER_UP, this.onPointerUp, this);
    this.input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, this.onPointerUp, this);
    this.scale.on(Phaser.Scale.Events.RESIZE, this.layout, this);
    this.game.events.on(Phaser.Core.Events.HIDDEN, this.pause, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.layout, this);
      this.game.events.off(Phaser.Core.Events.HIDDEN, this.pause, this);
    });
  }

  update(_: number, delta: number) {
    if (!this.timerStarted || this.paused || this.outcome !== 'playing' || !this.level.timeLimit) {
      return;
    }
    const secondsBefore = Math.ceil(this.timeLeftMs / 1000);
    this.timeLeftMs = Math.max(0, this.timeLeftMs - delta);
    const seconds = Math.ceil(this.timeLeftMs / 1000);
    if (seconds === secondsBefore) return;
    this.updateStats();
    if (seconds === 0) this.fail('outOfTime');
    else if (seconds <= TIME_WARNING_SECONDS) sfx.tick();
  }

  private buildBoard() {
    const { grid, imageKey } = this.level;
    const texture = this.textures.get(imageKey);
    const { width, height } = texture.getSourceImage();
    this.pieceWidth = width / grid;
    this.pieceHeight = height / grid;
    this.puzzle = new SwapPuzzle(grid);
    this.board = this.add.container(-width / 2, -height / 2);
    this.boardFrame = this.add.container(0, 0, [this.board]);

    for (let piece = 0; piece < grid * grid; piece++) {
      const x0 = Math.round((piece % grid) * this.pieceWidth);
      const y0 = Math.round(Math.floor(piece / grid) * this.pieceHeight);
      const x1 = Math.round(((piece % grid) + 1) * this.pieceWidth);
      const y1 = Math.round((Math.floor(piece / grid) + 1) * this.pieceHeight);
      texture.add(piece, 0, x0, y0, x1 - x0, y1 - y0);

      const image = this.add
        .image(0, 0, imageKey, piece)
        .setDisplaySize(this.pieceWidth, this.pieceHeight)
        .setInteractive({ useHandCursor: true });
      image.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, (pointer: Phaser.Input.Pointer) =>
        this.startDrag(piece, pointer),
      );
      this.board.add(image);
      this.pieces.push(image);
      this.moveToCell(piece);
    }

    this.seams = this.add.graphics();
    this.peekImage = this.add
      .image(width / 2, height / 2, imageKey, FULL_IMAGE_FRAME)
      .setVisible(false);
    this.landingPreview = this.add.graphics();
    this.ghosts = this.add.container();
    this.board.add([this.ghosts, this.landingPreview, this.seams, this.peekImage]);
    this.drawSeams();
  }

  private layout() {
    if (!this.ready) return;
    const { width, height } = this.scale;
    const boardWidth = this.pieceWidth * this.level.grid;
    const boardHeight = this.pieceHeight * this.level.grid;
    const availableHeight = height - HEADER_HEIGHT - FOOTER_HEIGHT;
    const scale = Math.min((width - 40) / boardWidth, availableHeight / boardHeight);
    this.boardFrame.setScale(scale).setPosition(width / 2, HEADER_HEIGHT + availableHeight / 2);
    this.buildHud();
  }

  private buildHud() {
    this.hud.forEach((o) => o.destroy());
    const { width, height } = this.scale;
    const backToLevels = () => this.scene.start('Levels', { chapter: this.level.chapter });

    const pauseButton =
      this.outcome === 'playing' ? { label: 'II', onClick: () => this.pause() } : undefined;
    this.hud = createHeader(this, `Level ${this.level.number}`, pauseButton);
    this.statsText = this.add
      .text(width / 2, 150, '', { fontFamily: FONT, fontSize: 34, fontStyle: 'bold' })
      .setOrigin(0.5);
    this.hud.push(this.statsText);
    this.updateStats();

    if (this.outcome === 'won') {
      this.hud.push(...this.createWinPanel(backToLevels));
      return;
    }
    if (this.outcome !== 'playing') {
      this.hud.push(...this.createFailPanel(backToLevels));
      return;
    }

    const peek = createButton(this, width / 2, height - FOOTER_HEIGHT / 2, 'Hold to Peek', null);
    peek.button.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, () => this.setPeek(true));
    peek.button.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => this.setPeek(false));
    peek.button.on(Phaser.Input.Events.GAMEOBJECT_POINTER_OUT, () => this.setPeek(false));
    this.hud.push(peek.button);
    if (this.paused) this.hud.push(...this.createPausePanel(backToLevels));
  }

  private pause() {
    if (!this.ready || this.paused || this.outcome !== 'playing') return;
    this.paused = true;
    this.setPeek(false);
    this.cancelDrag();
    this.buildHud();
  }

  private resume() {
    this.paused = false;
    this.buildHud();
  }

  private createPausePanel(backToLevels: () => void) {
    const { width, height } = this.scale;
    const x = width / 2;
    const y = height / 2;
    return [
      this.add.rectangle(x, y, width, height, COLORS.overlay, 0.75).setInteractive(),
      createTitle(this, y - 220, 'Paused', 72),
      createButton(this, x, y - 60, 'Resume', () => this.resume()).button,
      createButton(this, x, y + 70, 'Restart', () =>
        this.scene.restart({ level: this.level.number }),
      ).button,
      createButton(this, x, y + 200, 'Levels', backToLevels).button,
    ].map((o) => o.setDepth(PAUSE_DEPTH));
  }

  private cancelDrag() {
    if (!this.drag) return;
    const { group } = this.drag;
    this.drag = null;
    this.animateToCells(group, false);
  }

  private updateStats() {
    if (!this.statsText) return;
    const parts: string[] = [];
    let warning = false;
    if (this.level.timeLimit) {
      const seconds = Math.ceil(this.timeLeftMs / 1000);
      parts.push(`⏱ ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`);
      warning ||= seconds <= TIME_WARNING_SECONDS;
    }
    if (this.level.moveLimit) {
      parts.push(`Moves left: ${this.movesLeft}`);
      warning ||= this.movesLeft <= MOVES_WARNING;
    }
    this.statsText
      .setText(parts.join('     '))
      .setColor(warning && this.outcome === 'playing' ? COLORS.warning : COLORS.text);
  }

  private createFailPanel(backToLevels: () => void) {
    const { width, height } = this.scale;
    const message = this.outcome === 'outOfTime' ? 'Out of time!' : 'Out of moves!';
    const y = height - FOOTER_HEIGHT / 2;
    return [
      this.add
        .text(width / 2, height - FOOTER_HEIGHT - 10, message, {
          fontFamily: FONT,
          fontSize: 56,
          color: COLORS.title,
          fontStyle: 'bold',
          stroke: '#000000',
          strokeThickness: 8,
        })
        .setOrigin(0.5, 1),
      createButton(this, width / 2 - 160, y, 'Levels', backToLevels, 280, 88).button,
      createButton(
        this,
        width / 2 + 160,
        y,
        'Try Again',
        () => this.scene.restart({ level: this.level.number }),
        280,
        88,
      ).button,
    ];
  }

  private fail(outcome: 'outOfTime' | 'outOfMoves') {
    this.outcome = outcome;
    this.setPeek(false);
    this.pieces.forEach((p) => p.disableInteractive());
    this.cancelDrag();
    this.seams.clear();
    sfx.fail();
    this.pieces.forEach((p) => p.setTint(COLORS.failTint));
    this.tweens.add({
      targets: this.boardFrame,
      x: this.boardFrame.x + 16,
      duration: 50,
      yoyo: true,
      repeat: 3,
      ease: Phaser.Math.Easing.Sine.InOut,
    });
    this.buildHud();
  }

  private createWinPanel(backToLevels: () => void) {
    const { width, height } = this.scale;
    const next = LEVELS[this.level.number];
    const objects: Phaser.GameObjects.GameObject[] = [
      this.add
        .text(width / 2, height - FOOTER_HEIGHT - 10, 'Well done!', {
          fontFamily: FONT,
          fontSize: 56,
          color: COLORS.title,
          fontStyle: 'bold',
          stroke: '#000000',
          strokeThickness: 8,
        })
        .setOrigin(0.5, 1),
    ];
    const y = height - FOOTER_HEIGHT / 2;
    if (next) {
      objects.push(
        createButton(this, width / 2 - 160, y, 'Levels', backToLevels, 280, 88).button,
        createButton(
          this,
          width / 2 + 160,
          y,
          'Next',
          () => this.scene.start('Game', { level: next.number }),
          280,
          88,
        ).button,
      );
    } else {
      objects.push(createButton(this, width / 2, y, 'Levels', backToLevels, 280, 88).button);
    }
    return objects;
  }

  private setPeek(visible: boolean) {
    if (
      (visible && (this.busy || this.outcome !== 'playing')) ||
      this.peekImage.visible === visible
    ) {
      return;
    }
    (visible ? sfx.peekOpen : sfx.peekClose)();
    this.peekImage.setVisible(visible);
    this.board.bringToTop(this.peekImage);
  }

  private startDrag(piece: number, pointer: Phaser.Input.Pointer) {
    if (
      this.drag ||
      this.busy ||
      this.paused ||
      this.peekImage.visible ||
      this.outcome !== 'playing'
    ) {
      return;
    }
    this.timerStarted = true;
    const group = this.puzzle.groupOf(piece);
    this.board.bringToTop(this.ghosts);
    group.forEach((p) => this.board.bringToTop(this.pieces[p]));
    this.board.bringToTop(this.landingPreview);
    this.seams.clear();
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
    const dx = (pointer.x - this.drag.startX) / this.boardFrame.scale;
    const dy = (pointer.y - this.drag.startY) / this.boardFrame.scale;
    const { group, startPositions } = this.drag;
    group.forEach((p, i) =>
      this.pieces[p].setPosition(startPositions[i].x + dx, startPositions[i].y + dy),
    );
    this.drawLandingPreview(this.planDrop(group));
  }

  private planDrop(group: number[]) {
    const anchor = this.pieces[group[0]];
    const grid = this.level.grid;
    const col = Phaser.Math.Clamp(Math.floor(anchor.x / this.pieceWidth), 0, grid - 1);
    const row = Phaser.Math.Clamp(Math.floor(anchor.y / this.pieceHeight), 0, grid - 1);
    return this.puzzle.planMove(group, row * grid + col);
  }

  /** Outlines where the dragged pieces will land and shows faded copies of the pieces they push aside. */
  private drawLandingPreview(plan: MovePlan | null) {
    const key = plan ? plan.groupCells.join() : '';
    if (key === this.previewKey) return;
    this.previewKey = key;
    this.landingPreview.clear();
    this.ghosts.removeAll(true);
    if (!plan) return;

    const grid = this.level.grid;
    const thickness = Math.max(6, this.pieceWidth * 0.04);
    const cellOrigin = (cell: number) => ({
      x: (cell % grid) * this.pieceWidth,
      y: Math.floor(cell / grid) * this.pieceHeight,
    });

    plan.displaced.forEach((piece, i) => {
      const { x, y } = cellOrigin(plan.displacedCells[i]);
      this.ghosts.add(
        this.add
          .image(x + this.pieceWidth / 2, y + this.pieceHeight / 2, this.level.imageKey, piece)
          .setDisplaySize(this.pieceWidth, this.pieceHeight)
          .setAlpha(GHOST_ALPHA),
      );
    });

    this.landingPreview.lineStyle(thickness, PREVIEW_COLOR, 1);
    plan.groupCells.forEach((cell) => {
      const { x, y } = cellOrigin(cell);
      this.landingPreview.strokeRect(
        x + thickness / 2,
        y + thickness / 2,
        this.pieceWidth - thickness,
        this.pieceHeight - thickness,
      );
    });
  }

  private onPointerUp(pointer: Phaser.Input.Pointer) {
    if (!this.drag || pointer.id !== this.drag.pointerId) return;
    const { group } = this.drag;
    this.drag = null;

    const plan = this.planDrop(group);
    if (!plan) {
      sfx.bump();
      this.animateToCells(group, false);
      return;
    }
    const linksBefore = this.puzzle.linkCount();
    const moved = this.puzzle.applyMove(plan);
    sfx.drop();
    if (this.level.moveLimit) {
      this.movesLeft--;
      this.updateStats();
    }
    this.animateToCells(moved, this.puzzle.linkCount() > linksBefore);
  }

  private animateToCells(pieces: number[], joined: boolean) {
    this.busy = true;
    this.drawLandingPreview(null);
    this.tweens.add({
      targets: pieces.map((p) => this.pieces[p]),
      x: (_: unknown, __: string, ___: unknown, i: number) => this.cellCenter(pieces[i]).x,
      y: (_: unknown, __: string, ___: unknown, i: number) => this.cellCenter(pieces[i]).y,
      duration: SNAP_DURATION,
      ease: Phaser.Math.Easing.Cubic.Out,
      onComplete: () => {
        this.busy = false;
        if (this.outcome !== 'playing') return;
        this.drawSeams();
        if (this.puzzle.isSolved()) this.onSolved();
        else if (this.level.moveLimit && this.movesLeft === 0) this.fail('outOfMoves');
        else if (joined) sfx.join(this.puzzle.linkCount() / this.puzzle.maxLinks);
      },
    });
  }

  private onSolved() {
    this.outcome = 'won';
    sfx.win();
    if (progress.completeLevel(this.level.number)) this.time.delayedCall(900, sfx.unlock);
    this.pieces.forEach((p) => p.disableInteractive());
    const scale = this.boardFrame.scale;
    this.tweens.chain({
      targets: this.boardFrame,
      tweens: [
        { scale: scale * 1.08, duration: 120, ease: Phaser.Math.Easing.Cubic.Out },
        { scale, duration: 420, ease: Phaser.Math.Easing.Back.Out },
      ],
    });
    this.buildHud();
  }

  private cellCenter(piece: number) {
    const cell = this.puzzle.cellOfPiece[piece];
    const grid = this.level.grid;
    return {
      x: ((cell % grid) + 0.5) * this.pieceWidth,
      y: (Math.floor(cell / grid) + 0.5) * this.pieceHeight,
    };
  }

  private moveToCell(piece: number) {
    const { x, y } = this.cellCenter(piece);
    this.pieces[piece].setPosition(x, y);
  }

  private drawSeams() {
    this.seams.clear();
    if (this.puzzle.isSolved()) return;
    this.board.bringToTop(this.seams);
    this.seams.lineStyle(Math.max(3, this.pieceWidth * 0.02), COLORS.seam);
    const grid = this.level.grid;
    this.puzzle.cellOfPiece.forEach((cell, piece) => {
      const left = (cell % grid) * this.pieceWidth;
      const top = Math.floor(cell / grid) * this.pieceHeight;
      if (cell % grid < grid - 1 && !this.puzzle.isLinked(piece, 1, 0)) {
        this.seams.lineBetween(
          left + this.pieceWidth,
          top,
          left + this.pieceWidth,
          top + this.pieceHeight,
        );
      }
      if (Math.floor(cell / grid) < grid - 1 && !this.puzzle.isLinked(piece, 0, 1)) {
        this.seams.lineBetween(
          left,
          top + this.pieceHeight,
          left + this.pieceWidth,
          top + this.pieceHeight,
        );
      }
    });
  }
}
