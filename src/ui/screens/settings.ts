import { sfx } from '../../audio/sfx';
import { t } from '../../i18n';
import { player } from '../../state/player';
import { header, iconButton, tap } from '../components';
import { h } from '../dom';
import { icon } from '../icons';
import { openCredits } from '../popups/creditsPopup';
import { showScreen, type Scope } from '../router';
import { homeScreen } from './home';

export function settingsScreen(scope: Scope) {
  const soundIcon = h('span', {});
  const toggle = h('span', { class: 'toggle' });
  const renderSound = () => {
    soundIcon.replaceChildren(icon(player.soundOn ? 'volume_up' : 'volume_off'));
    toggle.classList.toggle('on', player.soundOn);
  };
  renderSound();

  const sound = h(
    'button',
    {
      class: 'row glass',
      type: 'button',
      onclick: () => {
        player.soundOn = !player.soundOn;
        renderSound();
        sfx.click();
      },
    },
    soundIcon,
    h('span', { class: 'grow title' }, t('settings.sound')),
    toggle,
  );

  const resetLabel = h('span', { class: 'grow title' }, t('settings.reset'));
  let confirming = false;
  const reset = h(
    'button',
    {
      class: 'row glass',
      type: 'button',
      onclick: tap(() => {
        if (!confirming) {
          confirming = true;
          resetLabel.textContent = t('settings.resetConfirm');
          resetLabel.style.color = 'var(--hard)';
          return;
        }
        player.reset();
        confirming = false;
        resetLabel.textContent = t('settings.resetDone');
        resetLabel.style.color = '';
      }),
    },
    icon('refresh'),
    resetLabel,
  );

  const credits = h(
    'button',
    { class: 'row glass', type: 'button', onclick: tap(openCredits) },
    icon('info'),
    h('span', { class: 'grow title' }, t('settings.credits')),
    icon('chevron_right'),
  );

  return h(
    'div',
    { class: 'screen' },
    header(
      scope,
      iconButton('arrow_back', t('a11y.back'), () => showScreen(homeScreen)),
      [t('settings.title')],
    ),
    h('div', { class: 'list', style: 'margin-top:24px' }, sound, reset, credits),
  );
}
