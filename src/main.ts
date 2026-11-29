import Phaser from 'phaser';
import { GameScene } from './scenes/GameScene';
import { HomeScene } from './scenes/HomeScene';
import { LevelsScene } from './scenes/LevelsScene';
import { SettingsScene } from './scenes/SettingsScene';
import { SplashScene } from './scenes/SplashScene';
import { COLORS } from './ui/theme';

const preventDefault = (event: Event) => event.preventDefault();
document.addEventListener('contextmenu', preventDefault);
document.addEventListener('gesturestart', preventDefault);
document.addEventListener('dblclick', preventDefault);

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: COLORS.background,
  scale: {
    mode: Phaser.Scale.EXPAND,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 720,
    height: 1280,
  },
  input: {
    activePointers: 3,
  },
  scene: [SplashScene, HomeScene, LevelsScene, SettingsScene, GameScene],
});
