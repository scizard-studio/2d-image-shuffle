import type { Level } from '../game/levels';
import { player } from '../state/player';
import { openOutOfLives } from './popups/livesPopup';
import { showScreen } from './router';
import { gameScreen } from './screens/game';

/** Starts a level when the player has a life, otherwise offers ways to get one. */
export function playLevel(level: Level) {
  if (!player.canPlay) {
    openOutOfLives(() => playLevel(level));
    return;
  }
  showScreen((scope) => gameScreen(scope, level));
}
