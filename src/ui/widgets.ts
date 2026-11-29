import Phaser from 'phaser';
import { sfx } from '../audio/sfx';
import { COLORS, FONT } from './theme';

export function createButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  label: string,
  onClick: (() => void) | null,
  width = 420,
  height = 96,
) {
  const background = scene.add.graphics();
  background.fillStyle(COLORS.button).fillRoundedRect(-width / 2, -height / 2, width, height, 24);
  const text = scene.add
    .text(0, 0, label, {
      fontFamily: FONT,
      fontSize: Math.round(height * 0.38),
      color: COLORS.buttonText,
      fontStyle: 'bold',
    })
    .setOrigin(0.5);

  const button = scene.add.container(x, y, [background, text]).setSize(width, height);
  button.setInteractive({ useHandCursor: true });
  button.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, () => button.setScale(0.95));
  button.on(Phaser.Input.Events.GAMEOBJECT_POINTER_OUT, () => button.setScale(1));
  button.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => {
    button.setScale(1);
    if (!onClick) return;
    sfx.click();
    onClick();
  });
  return { button, text };
}

export function createTitle(scene: Phaser.Scene, y: number, text: string, size = 56) {
  return scene.add
    .text(scene.scale.width / 2, y, text, {
      fontFamily: FONT,
      fontSize: size,
      color: COLORS.title,
      fontStyle: 'bold',
      align: 'center',
    })
    .setOrigin(0.5);
}

export function restartOnResize(scene: Phaser.Scene, getData?: () => object) {
  const restart = () => scene.scene.restart(getData?.());
  scene.scale.once(Phaser.Scale.Events.RESIZE, restart);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () =>
    scene.scale.off(Phaser.Scale.Events.RESIZE, restart),
  );
}
