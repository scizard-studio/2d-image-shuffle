import Phaser from 'phaser';
import { progress } from '../progress';
import { createButton, createHeader, restartOnResize } from '../ui/widgets';

export class SettingsScene extends Phaser.Scene {
  constructor() {
    super('Settings');
  }

  create() {
    const { width, height } = this.scale;
    const x = width / 2;
    createHeader(this, 'Settings', { label: '<', onClick: () => this.scene.start('Home') });

    const soundLabel = () => `Sound: ${progress.soundOn ? 'On' : 'Off'}`;
    const sound = createButton(this, x, height * 0.35, soundLabel(), () => {
      progress.soundOn = !progress.soundOn;
      sound.text.setText(soundLabel());
    });

    let confirming = false;
    const reset = createButton(this, x, height * 0.35 + 130, 'Reset Progress', () => {
      if (!confirming) {
        confirming = true;
        reset.text.setText('Tap again to reset');
        return;
      }
      progress.reset();
      confirming = false;
      reset.text.setText('Progress reset');
    });

    restartOnResize(this);
  }
}
