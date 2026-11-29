import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';

const preventDefault = (event: Event) => event.preventDefault();
document.addEventListener('contextmenu', preventDefault);
document.addEventListener('gesturestart', preventDefault);
document.addEventListener('dblclick', preventDefault);

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#1a1030',
  scale: {
    mode: Phaser.Scale.RESIZE,
    width: '100%',
    height: '100%',
  },
  input: {
    activePointers: 3,
  },
  scene: [BootScene],
});
