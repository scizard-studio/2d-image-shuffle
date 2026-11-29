import { CONFIG, type Challenge, type WorldConfig } from '../../config/game.config';
import { showRewardedAd } from '../../ads/ads';
import { sfx } from '../../audio/sfx';
import type { Level } from '../../game/levels';
import type { LevelSession } from '../../game/LevelSession';
import { t } from '../../i18n';
import { player } from '../../state/player';
import { CHALLENGE_ICONS, button, costBadge, tap, worldName } from '../components';
import { animate, h } from '../dom';
import { flyCoins, toast } from '../fx';
import { icon } from '../icons';
import { appRoot, openPopup } from '../router';

const coinPill = () => appRoot.querySelector('.pill-coin');

export function openPause(
  session: LevelSession,
  actions: { resume: () => void; restart: () => void; quit: () => void },
) {
  sfx.popup();
  const costsLife = session.started;
  openPopup((close) =>
    h(
      'div',
      { class: 'modal' },
      h('h2', { class: 'headline', style: 'margin:0' }, t('pause.title')),
      costsLife ? h('p', { class: 'body-sm', style: 'margin:0' }, t('pause.lifeWarning')) : null,
      h(
        'div',
        { class: 'modal-actions' },
        button(
          'primary',
          [icon('play_arrow'), t('pause.resume')],
          () => {
            close();
            actions.resume();
          },
          'btn-wide',
        ),
        button(
          'secondary',
          [icon('replay'), t('pause.restart')],
          () => {
            close();
            actions.restart();
          },
          'btn-wide',
        ),
        button('ghost', [icon('logout'), t('pause.quit')], () => {
          close();
          actions.quit();
        }),
      ),
    ),
  );
}

const FAIL_TITLES: Record<Challenge, 'fail.moves' | 'fail.time' | 'fail.streak'> = {
  moves: 'fail.moves',
  time: 'fail.time',
  streak: 'fail.streak',
};

function continueLabel(reason: Challenge) {
  if (reason === 'moves') return t('fail.continueMoves', { count: CONFIG.continue.extraMoves });
  if (reason === 'time') return t('fail.continueTime', { count: CONFIG.continue.extraSeconds });
  return t('fail.continueStreak');
}

export function openFail(session: LevelSession, onGiveUp: () => void) {
  const reason = session.failReason ?? 'moves';
  openPopup((close) => {
    const cost = session.nextContinueCost;
    const pay = button(
      'primary',
      [continueLabel(reason), costBadge(cost)],
      () => {
        if (!player.spendCoins(cost)) {
          sfx.denied();
          animate(pay, 'denied');
          toast(t('game.notEnoughCoins'), 'warn');
          return;
        }
        close();
        session.continueAfterFail('coins');
      },
      'btn-wide',
    );
    const watchAd = session.canContinueWithAd
      ? button(
          'secondary',
          [icon('play_circle'), t('fail.watchAd')],
          async () => {
            if (!(await showRewardedAd())) return;
            close();
            session.continueAfterFail('ad');
          },
          'btn-wide',
        )
      : null;
    const giveUp = button('ghost', [t('fail.giveUp'), icon('favorite'), ')'], () => {
      close();
      onGiveUp();
    });
    return h(
      'div',
      { class: 'modal' },
      h('div', { class: 'modal-icon' }, icon(CHALLENGE_ICONS[reason])),
      h('h2', { class: 'headline', style: 'margin:0' }, t(FAIL_TITLES[reason])),
      h('p', { class: 'body-sm', style: 'margin:0' }, t('fail.body')),
      h('div', { class: 'modal-actions' }, pay, watchAd, giveUp),
    );
  });
}

export function openFailed(onRetry: () => void, onHome: () => void) {
  openPopup((close) =>
    h(
      'div',
      { class: 'modal' },
      h('div', { class: 'modal-icon', style: 'color:var(--heart)' }, icon('heart_broken')),
      h('h2', { class: 'headline', style: 'margin:0' }, t('failed.title')),
      h('p', { class: 'body-sm', style: 'margin:0' }, t('failed.body')),
      h(
        'div',
        { class: 'modal-actions' },
        button(
          'primary',
          [icon('replay'), t('failed.retry')],
          () => {
            close();
            onRetry();
          },
          'btn-wide',
        ),
        button('ghost', [t('failed.home')], () => {
          close();
          onHome();
        }),
      ),
    ),
  );
}

export function openWin(
  level: Level,
  reward: number,
  next: Level | null,
  actions: { next: () => void; levels: () => void },
) {
  openPopup((close) => {
    const rewardAmount = h('span', {}, `+${reward}`);
    const rewardPill = h('div', { class: 'reward-pill mono' }, icon('coin'), rewardAmount);
    window.setTimeout(
      () => flyCoins(rewardPill, coinPill(), reward, () => player.addCoins(reward)),
      650,
    );

    let doubled = false;
    const double = h(
      'button',
      {
        class: 'chip glass',
        type: 'button',
        onclick: tap(async () => {
          if (doubled || !(await showRewardedAd())) return;
          doubled = true;
          double.remove();
          rewardAmount.textContent = `+${reward * 2}`;
          animate(rewardPill, 'bump');
          flyCoins(rewardPill, coinPill(), reward, () => player.addCoins(reward));
        }),
      },
      icon('play_circle'),
      t('win.double'),
    );

    return h(
      'div',
      { class: 'modal' },
      h(
        'div',
        {},
        h(
          'div',
          { class: 'label', style: `color:${level.world.color}` },
          t('win.subtitle', {
            world: worldName(level.world),
            level: level.number,
          }),
        ),
        h('h2', { class: 'headline', style: 'margin:4px 0 0' }, t('win.title')),
      ),
      h('img', { class: 'win-photo', src: level.imageUrl, alt: '' }),
      rewardPill,
      double,
      h(
        'div',
        { class: 'modal-actions' },
        next
          ? button(
              'primary',
              [t('win.next'), icon('chevron_right')],
              () => {
                close();
                actions.next();
              },
              'btn-wide btn-big',
            )
          : h('p', { class: 'title', style: 'margin:0' }, t('win.finished')),
        button('ghost', [icon('grid_view'), t('win.levels')], () => {
          close();
          actions.levels();
        }),
      ),
    );
  });
}

export function openWorldUnlocked(world: WorldConfig, onContinue: () => void) {
  sfx.worldUnlock();
  openPopup((close) =>
    h(
      'div',
      { class: 'modal', style: `--world:${world.color}` },
      h(
        'div',
        {
          class: 'modal-icon',
          style: `background:${world.color}33;color:${world.color};width:88px;height:88px;font-size:44px`,
        },
        icon(world.icon),
      ),
      h('div', { class: 'label', style: `color:${world.color}` }, t('world.unlockedTitle')),
      h('h2', { class: 'display', style: 'margin:0' }, worldName(world)),
      h('p', { class: 'body-sm', style: 'margin:0' }, t('world.unlockedBody')),
      h(
        'div',
        { class: 'modal-actions' },
        button(
          'primary',
          [t('world.continue'), icon('chevron_right')],
          () => {
            close();
            onContinue();
          },
          'btn-wide btn-big',
        ),
      ),
    ),
  );
}
