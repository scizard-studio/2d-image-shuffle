import { LEVELS } from '../../game/levels';
import { t } from '../../i18n';
import { button } from '../components';
import { h } from '../dom';
import { openPopup } from '../router';

export function openCredits() {
  openPopup((close) => {
    const credited = LEVELS.filter((level) => level.credit);
    const list = credited.length
      ? credited.map((level) =>
          h(
            'p',
            {},
            h(
              'a',
              {
                href: level.credit?.url ?? '',
                target: '_blank',
                rel: 'noopener',
                style: 'color:inherit',
              },
              t('credits.entry', {
                level: level.number,
                author: level.credit?.author ?? '',
                source: level.credit?.source ?? '',
              }),
            ),
          ),
        )
      : [h('p', { class: 'body-sm' }, t('credits.none'))];
    return h(
      'div',
      { class: 'modal' },
      h('h2', { class: 'headline', style: 'margin:0' }, t('credits.title')),
      h('div', { class: 'credits-list' }, ...list),
      h('div', { class: 'modal-actions' }, button('secondary', [t('common.close')], close)),
    );
  });
}
