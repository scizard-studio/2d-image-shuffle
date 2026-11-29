import { CONFIG, type WheelPrize } from '../../config/game.config';
import { showRewardedAd } from '../../ads/ads';
import { sfx } from '../../audio/sfx';
import { t } from '../../i18n';
import { player } from '../../state/player';
import { button } from '../components';
import { h } from '../dom';
import { confetti, flyCoins, toast } from '../fx';
import { icon } from '../icons';
import { appRoot, openPopup } from '../router';

const SEGMENT_COLORS = ['#F5A623', '#FFD27A'];

function prizeLabel(prize: WheelPrize) {
  if (prize.type === 'coins') return [icon('coin'), String(prize.amount)];
  if (prize.type === 'life') return [icon('favorite'), `+${prize.amount}`];
  return [icon('all_inclusive'), t('wheel.unlimitedShort', { minutes: prize.minutes })];
}

function prizeMessage(prize: WheelPrize) {
  if (prize.type === 'coins') return t('wheel.wonCoins', { amount: prize.amount });
  if (prize.type === 'life') return t('wheel.wonLife', { amount: prize.amount });
  return t('wheel.wonUnlimited', { minutes: prize.minutes });
}

/** Rotation of the wheel element, in degrees, read from its live transform. */
function currentRotation(element: HTMLElement) {
  const { a, b } = new DOMMatrix(getComputedStyle(element).transform);
  return (Math.atan2(b, a) * 180) / Math.PI;
}

export function openWheel() {
  sfx.popup();
  openPopup((close) => {
    const { prizes } = CONFIG.wheel;
    const segment = 360 / prizes.length;
    const gradient = prizes
      .map((_, i) => `${SEGMENT_COLORS[i % 2]} ${i * segment}deg ${(i + 1) * segment}deg`)
      .join(', ');
    const wheel = h('div', { class: 'wheel', style: `background: conic-gradient(${gradient})` });
    prizes.forEach((prize, i) => {
      const angle = i * segment + segment / 2 - 90;
      const label = h('div', { class: 'wheel-label' }, ...prizeLabel(prize));
      label.style.transform = `rotate(${angle}deg) translateY(-50%)`;
      wheel.append(label);
    });

    const actions = h('div', { class: 'modal-actions' });
    let rotation = 0;
    let spinning = false;

    const spin = (kind: 'free' | 'ad') => {
      if (spinning) return;
      spinning = true;
      renderActions();
      const index = player.spinWheel(kind);
      const prize = prizes[index];
      const center = index * segment + segment / 2;
      const target = rotation + 360 * 5 + ((((-center - rotation) % 360) + 360) % 360);
      const animation = wheel.animate(
        [{ transform: `rotate(${rotation}deg)` }, { transform: `rotate(${target}deg)` }],
        {
          duration: CONFIG.wheel.spinSeconds * 1000,
          easing: 'cubic-bezier(0.15, 0.6, 0.15, 1)',
          fill: 'forwards',
        },
      );
      let lastSegment = -1;
      const ticker = () => {
        if (animation.playState !== 'running') return;
        const current = Math.floor((((currentRotation(wheel) % 360) + 360) % 360) / segment);
        if (current !== lastSegment) {
          lastSegment = current;
          sfx.wheelTick();
        }
        requestAnimationFrame(ticker);
      };
      requestAnimationFrame(ticker);
      animation.onfinish = () => {
        rotation = target % 360;
        spinning = false;
        sfx.prize();
        confetti();
        toast(prizeMessage(prize));
        if (prize.type === 'coins') {
          flyCoins(wheel, appRoot.querySelector('.pill-coin'), prize.amount, () =>
            player.claimPrize(prize),
          );
        } else {
          player.claimPrize(prize);
        }
        renderActions();
      };
    };

    const renderActions = () => {
      const items: HTMLElement[] = [];
      if (player.freeSpinAvailable) {
        items.push(
          button('primary', [icon('casino'), t('wheel.spin')], () => spin('free'), 'btn-wide'),
        );
      } else if (player.adSpinAvailable) {
        items.push(
          button(
            'primary',
            [icon('play_circle'), t('wheel.spinAd')],
            async () => {
              if (await showRewardedAd()) spin('ad');
            },
            'btn-wide',
          ),
        );
      } else {
        items.push(h('p', { class: 'body-sm', style: 'margin:0' }, t('wheel.comeBack')));
      }
      items.push(button('ghost', [t('wheel.close')], close));
      items.forEach((item) => item.toggleAttribute('disabled', spinning));
      actions.replaceChildren(...items);
    };
    renderActions();

    return h(
      'div',
      { class: 'modal' },
      h('h2', { class: 'headline', style: 'margin:0' }, t('wheel.title')),
      h(
        'div',
        { class: 'wheel-wrap' },
        h('div', { class: 'wheel-pointer' }),
        wheel,
        h('div', { class: 'wheel-hub' }),
      ),
      actions,
    );
  });
}
