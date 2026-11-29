import { CONFIG } from '../config/game.config';
import { t } from '../i18n';
import { h } from '../ui/dom';
import { appRoot } from '../ui/router';

/**
 * Rewarded ads. Until the phone app adds a real ad network, a short stand-in screen plays and the
 * reward is always granted, so the economy can be tested in the browser.
 */
export function showRewardedAd(): Promise<boolean> {
  return new Promise((resolve) => {
    const fill = h('div', { style: 'width:0%' });
    const screen = h(
      'div',
      { class: 'ad-screen' },
      h('div', { class: 'title' }, t('ad.playing')),
      h('div', { class: 'progress' }, fill),
    );
    appRoot.append(screen);
    const duration = CONFIG.ads.fakeAdSeconds * 1000;
    fill.animate([{ width: '0%' }, { width: '100%' }], { duration, fill: 'forwards' });
    window.setTimeout(() => {
      screen.remove();
      resolve(true);
    }, duration);
  });
}
