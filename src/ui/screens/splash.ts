import { LEVELS } from '../../game/levels';
import { t } from '../../i18n';
import { logoMark } from '../components';
import { h } from '../dom';
import { showScreen } from '../router';
import { homeScreen } from './home';

const FONTS = ['500 16px Ubuntu', '700 16px Ubuntu', '16px Alata', '600 16px "Spline Sans Mono"'];

export function splashScreen() {
  const fill = h('div', { style: 'width:0%' });
  const root = h(
    'div',
    { class: 'screen splash' },
    h(
      'div',
      { class: 'brand' },
      logoMark(LEVELS[0].thumbUrl),
      h('h1', { class: 'display', style: 'margin:0' }, t('app.name')),
    ),
    h('div', { class: 'progress' }, fill),
  );

  // Full photos are only fetched into the browser cache here; each is decoded when its level opens.
  const tasks: Promise<unknown>[] = [
    ...FONTS.map((font) => document.fonts.load(font)),
    ...LEVELS.map((level) => {
      const image = new Image();
      image.src = level.thumbUrl;
      return image.decode();
    }),
    ...LEVELS.map((level) => fetch(level.imageUrl).then((response) => response.blob())),
  ];
  let done = 0;
  const settled = tasks.map((task) =>
    task
      .catch(() => undefined)
      .finally(() => {
        done++;
        fill.style.width = `${(done / tasks.length) * 100}%`;
      }),
  );
  void Promise.all(settled).then(() => showScreen(homeScreen));

  return root;
}
