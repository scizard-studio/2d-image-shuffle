import Phaser from 'phaser';
import { progress } from '../progress';
import { createButton, createTitle, restartOnResize } from '../ui/widgets';

export class SettingsScene extends Phaser.Scene {
  constructor() {
    super('Settings');
  }

  create() {
    const { width, height } = this.scale;
    const x = width / 2;
    createTitle(this, height * 0.2, 'Settings', 72);

    const soundLabel = () => `Sound: ${progress.soundOn ? 'On' : 'Off'}`;
    const sound = createButton(this, x, height * 0.4, soundLabel(), () => {
      progress.soundOn = !progress.soundOn;
      sound.text.setText(soundLabel());
    });

    let confirming = false;
    const reset = createButton(this, x, height * 0.4 + 130, 'Reset Progress', () => {
      if (!confirming) {
        confirming = true;
        reset.text.setText('Tap again to reset');
        return;
      }
      progress.reset();
      confirming = false;
      reset.text.setText('Progress reset');
    });

    createButton(this, x, height * 0.8, 'Back', () => this.scene.start('Home'));
    restartOnResize(this);
  }
}
