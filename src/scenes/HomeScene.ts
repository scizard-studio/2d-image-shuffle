import Phaser from 'phaser';
import { createButton, createTitle, restartOnResize } from '../ui/widgets';

export class HomeScene extends Phaser.Scene {
  constructor() {
    super('Home');
  }

  create() {
    const { width, height } = this.scale;
    createTitle(this, height * 0.3, 'Fairytale\nAdventure', 84);
    createButton(this, width / 2, height * 0.58, 'Play', () => this.scene.start('Levels'));
    createButton(this, width / 2, height * 0.58 + 130, 'Settings', () =>
      this.scene.start('Settings'),
    );
    restartOnResize(this);
  }
}
