import Phaser from 'phaser';
import { music } from '../audio/music';
import { progress } from '../progress';
import { createButton, createHeader, restartOnResize } from '../ui/widgets';

export class SettingsScene extends Phaser.Scene {
  constructor() {
    super('Settings');
  }

  create() {
    const { width, height } = this.scale;
    const x = width / 2;
    music.play('menu');
    createHeader(this, 'Settings', { label: '<', onClick: () => this.scene.start('Home') });

    const soundLabel = () => `Sound: ${progress.soundOn ? 'On' : 'Off'}`;
    const sound = createButton(this, x, height * 0.35, soundLabel(), () => {
      progress.soundOn = !progress.soundOn;
      sound.text.setText(soundLabel());
    });

    const musicLabel = () => `Music: ${progress.musicOn ? 'On' : 'Off'}`;
    const musicButton = createButton(this, x, height * 0.35 + 130, musicLabel(), () => {
      progress.musicOn = !progress.musicOn;
      musicButton.text.setText(musicLabel());
      music.refresh();
    });

    let confirming = false;
    const reset = createButton(this, x, height * 0.35 + 260, 'Reset Progress', () => {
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
