import { type Challenge, type Tier, type WorldConfig } from '../config/game.config';
import { formatTime, t } from '../i18n';
import { sfx } from '../audio/sfx';
import { player } from '../state/player';
import { animate, h } from './dom';
import { icon, type IconName } from './icons';
import type { Scope } from './router';

export const CHALLENGE_ICONS: Record<Challenge, IconName> = {
  moves: 'swap_horiz',
  time: 'schedule',
  streak: 'bolt',
};

export function worldName(world: WorldConfig) {
  return t(`world.${world.id}`);
}

/** Wraps a click handler with the shared tap sound. */
export const tap = (handler: () => void) => () => {
  sfx.click();
  handler();
};

export function button(
  variant: 'primary' | 'secondary' | 'ghost',
  content: (Node | string)[],
  onClick: () => void,
  extraClass = '',
) {
  return h(
    'button',
    { class: `btn btn-${variant} ${extraClass}`, type: 'button', onclick: tap(onClick) },
    ...content,
  );
}

export function iconButton(name: IconName, label: string, onClick: () => void) {
  return h(
    'button',
    { class: 'icon-btn glass', type: 'button', 'aria-label': label, onclick: tap(onClick) },
    icon(name),
  );
}

export function costBadge(amount: number) {
  return h('span', { class: 'cost-badge mono' }, icon('coin'), String(amount));
}

export function tierTag(tier: Tier) {
  if (tier !== 'hard' && tier !== 'superHard') return null;
  return h('span', { class: `tag tag-${tier}` }, t(`tier.${tier}`));
}

/** Lives and coins pills that keep themselves up to date while their scope is alive. */
export function resourcePills(scope: Scope) {
  const livesValue = h('span', { class: 'mono' });
  const livesSub = h('span', { class: 'pill-sub mono' });
  const coinsValue = h('span', { class: 'mono' });
  const lives = h(
    'div',
    { class: 'pill glass pill-heart' },
    icon('favorite'),
    livesValue,
    livesSub,
  );
  const coins = h('div', { class: 'pill glass pill-coin' }, icon('coin'), coinsValue);

  let shownCoins = player.coins;
  let shownLives = player.lives;
  const render = () => {
    if (player.coins !== shownCoins) animate(coins, 'bump');
    if (player.lives < shownLives) animate(lives, 'heart-break');
    else if (player.lives > shownLives) animate(lives, 'bump');
    shownCoins = player.coins;
    shownLives = player.lives;
    if (player.hasUnlimitedLives) {
      livesValue.textContent = '∞';
      livesSub.textContent = formatTime(player.unlimitedSecondsLeft);
    } else {
      livesValue.textContent = String(player.lives);
      const next = player.secondsToNextLife;
      livesSub.textContent = next === null ? '' : formatTime(next);
    }
    coinsValue.textContent = String(player.coins);
  };

  render();
  const timer = window.setInterval(render, 1000);
  const unsubscribe = player.subscribe(render);
  scope.onDispose(() => {
    window.clearInterval(timer);
    unsubscribe();
  });
  return h('div', { class: 'pills' }, lives, coins);
}

export function header(
  scope: Scope,
  left: HTMLElement | null,
  title: (Node | string)[],
  extraClass = '',
) {
  return h(
    'header',
    { class: `header ${extraClass}` },
    left ?? h('span', { class: 'icon-btn', hidden: true }),
    h('div', { class: 'header-title headline' }, ...title),
    resourcePills(scope),
  );
}

export function logoMark(imageUrl: string) {
  const tiles = Array.from({ length: 4 }, () =>
    h('span', { style: `background-image:url(${imageUrl})` }),
  );
  return h('div', { class: 'logo-mark glass' }, ...tiles);
}

export function challengeChips(
  challenges: Challenge[],
  values: Partial<Record<Challenge, string>>,
) {
  return challenges.map((challenge) =>
    h(
      'span',
      { class: 'chip glass' },
      icon(CHALLENGE_ICONS[challenge]),
      h('span', {}, t(`challenge.${challenge}`)),
      values[challenge] ? h('span', { class: 'mono' }, values[challenge]) : null,
    ),
  );
}
