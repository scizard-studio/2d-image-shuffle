import Phaser from 'phaser';
import { BACKGROUND_COLOR, BoardScene, type BoardSetup } from './BoardScene';

const BOARD = 'Board';

// The canvas is rendered at device resolution (capped for performance) and scaled down with CSS,
// so photos stay sharp on high-density phone screens.
const pixelRatio = () => Math.min(window.devicePixelRatio || 1, 2);

export const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: BACKGROUND_COLOR,
  scale: {
    mode: Phaser.Scale.NONE,
    width: window.innerWidth * pixelRatio(),
    height: window.innerHeight * pixelRatio(),
    zoom: 1 / pixelRatio(),
  },
  input: { activePointers: 3 },
  banner: false,
});

game.scene.add(BOARD, BoardScene, false);
game.events.once(Phaser.Core.Events.READY, () => game.loop.sleep());

window.addEventListener('resize', () => {
  game.scale.resize(window.innerWidth * pixelRatio(), window.innerHeight * pixelRatio());
  game.scale.setZoom(1 / pixelRatio());
});

/** Converts an on-screen element's bounds into canvas pixels. */
export function toCanvasRect(element: Element) {
  const rect = element.getBoundingClientRect();
  const ratio = pixelRatio();
  return new Phaser.Geom.Rectangle(
    rect.left * ratio,
    rect.top * ratio,
    rect.width * ratio,
    rect.height * ratio,
  );
}

export function startBoard(setup: BoardSetup) {
  game.loop.wake();
  game.scene.start(BOARD, setup);
  return game.scene.getScene(BOARD) as BoardScene;
}

export function stopBoard() {
  game.scene.stop(BOARD);
  game.loop.sleep();
}
