import { CONFIG, WORLDS } from '../../config/game.config';
import { showRewardedAd } from '../../ads/ads';
import { LEVELS, levelsInWorld } from '../../game/levels';
import { t } from '../../i18n';
import { player } from '../../state/player';
import { button, logoMark, resourcePills, tap, worldName } from '../components';
import { h } from '../dom';
import { playLevel } from '../flow';
import { flyCoins } from '../fx';
import { icon, type IconName } from '../icons';
import { openWheel } from '../popups/wheelPopup';
import { showScreen, type Scope } from '../router';
import { levelsScreen } from './levels';
import { settingsScreen } from './settings';

const COLLAGE_SIZE = 5;

export function homeScreen(scope: Scope) {
  const next = player.nextLevel;
  const current = next ?? LEVELS[LEVELS.length - 1];
  const world = current.world;
  const done = player.completedInWorld(current.worldIndex);
  const total = levelsInWorld(current.worldIndex).length;
  const pills = resourcePills(scope);

  const background = h(
    'div',
    { class: 'home-bg', 'aria-hidden': 'true' },
    ...WORLDS.slice(0, COLLAGE_SIZE).map((_, i) =>
      h('img', { src: levelsInWorld(i)[0].thumbUrl, alt: '' }),
    ),
  );

  const worldCard = h(
    'button',
    {
      class: 'world-card glass',
      type: 'button',
      style: `--world:${world.color}`,
      onclick: tap(() => showScreen((s) => levelsScreen(s, current.worldIndex))),
    },
    h('img', { src: current.thumbUrl, alt: '' }),
    h(
      'div',
      { class: 'world-card-info' },
      h(
        'div',
        { class: 'world-card-top' },
        h('span', { class: 'label' }, t('home.currentWorld')),
        h('span', { class: 'mono' }, `${done} / ${total}`),
      ),
      h('div', { class: 'title' }, worldName(world)),
      h('div', { class: 'progress' }, h('div', { style: `width:${(done / total) * 100}%` })),
    ),
    icon('chevron_right'),
  );

  const play = next
    ? button(
        'primary',
        [icon('play_arrow'), t('home.play', { level: next.number })],
        () => playLevel(next),
        'btn-wide btn-big',
      )
    : button(
        'primary',
        [t('home.allDone')],
        () => showScreen((s) => levelsScreen(s, current.worldIndex)),
        'btn-wide btn-big',
      );

  const adChip = h('button', { class: 'chip glass', type: 'button' });
  const renderAdChip = () => {
    const available = player.coinAdsLeft > 0;
    adChip.replaceChildren(
      icon('play_circle'),
      available ? t('home.watchAdCoins', { coins: CONFIG.ads.coinReward }) : t('home.adsDone'),
    );
    adChip.toggleAttribute('disabled', !available);
    adChip.style.opacity = available ? '1' : '0.5';
  };
  adChip.addEventListener(
    'click',
    tap(async () => {
      if (player.coinAdsLeft <= 0 || !(await showRewardedAd())) return;
      flyCoins(adChip, pills.querySelector('.pill-coin'), CONFIG.ads.coinReward, () =>
        player.rewardCoinAd(),
      );
    }),
  );
  renderAdChip();
  scope.onDispose(player.subscribe(renderAdChip));

  const spinDot = h('span', { class: 'notify-dot' });
  const renderSpinDot = () => {
    spinDot.hidden = !player.freeSpinAvailable;
  };
  renderSpinDot();
  scope.onDispose(player.subscribe(renderSpinDot));

  const roundButton = (name: IconName, label: string, onClick: () => void, extra?: HTMLElement) =>
    h(
      'div',
      { class: 'round-item' },
      h(
        'button',
        { class: 'round-btn glass', type: 'button', 'aria-label': label, onclick: tap(onClick) },
        icon(name),
        extra ?? null,
      ),
      h('span', { class: 'label' }, label),
    );

  return h(
    'div',
    { class: 'screen' },
    background,
    h('div', { class: 'home-bg-shade' }),
    h('div', { class: 'home-top' }, pills),
    h(
      'main',
      { class: 'home-main' },
      h(
        'div',
        { class: 'brand' },
        logoMark(current.thumbUrl),
        h('h1', { class: 'display', style: 'margin:0' }, t('app.name')),
        h('p', { class: 'body-sm', style: 'margin:0' }, t('app.tagline')),
      ),
      worldCard,
      h('div', { class: 'home-actions' }, play, adChip),
    ),
    h(
      'footer',
      { class: 'home-footer' },
      roundButton('casino', t('home.dailySpin'), openWheel, spinDot),
      roundButton('grid_view', t('home.levels'), () =>
        showScreen((s) => levelsScreen(s, current.worldIndex)),
      ),
      roundButton('settings', t('home.settings'), () => showScreen(settingsScreen)),
    ),
  );
}
