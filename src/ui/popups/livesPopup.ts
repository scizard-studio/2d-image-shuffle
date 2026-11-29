import { CONFIG } from '../../config/game.config';
import { showRewardedAd } from '../../ads/ads';
import { sfx } from '../../audio/sfx';
import { formatTime, t } from '../../i18n';
import { player } from '../../state/player';
import { button } from '../components';
import { animate, h } from '../dom';
import { icon } from '../icons';
import { appRoot, openPopup } from '../router';

/** Offers ways to get a life; `onLife` runs once the player can play again. */
export function openOutOfLives(onLife?: () => void) {
  sfx.popup();
  openPopup((close, scope) => {
    const countdown = h('p', { class: 'body-sm mono', style: 'margin:0' });
    const render = () => {
      const seconds = player.secondsToNextLife;
      countdown.textContent =
        seconds === null ? t('lives.full') : t('lives.body', { time: formatTime(seconds) });
      if (player.canPlay && onLife) {
        close();
        onLife();
      }
    };
    render();
    const timer = window.setInterval(render, 1000);
    scope.onDispose(() => window.clearInterval(timer));

    const watchAd = button(
      'primary',
      [icon('play_circle'), t('lives.watchAd'), icon('favorite')],
      async () => {
        if (!(await showRewardedAd())) return;
        player.addLives(CONFIG.ads.lifeReward);
        const heart = appRoot.querySelector('.pill-heart');
        if (heart) animate(heart, 'bump');
        sfx.prize();
        render();
      },
      'btn-wide',
    );

    return h(
      'div',
      { class: 'modal' },
      h('div', { class: 'modal-icon', style: 'color:var(--heart)' }, icon('heart_broken')),
      h('h2', { class: 'headline', style: 'margin:0' }, t('lives.title')),
      countdown,
      h('div', { class: 'modal-actions' }, watchAd, button('ghost', [t('lives.close')], close)),
    );
  });
}
