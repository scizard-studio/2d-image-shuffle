import { WORLDS } from '../../config/game.config';
import { levelsInWorld, type Level } from '../../game/levels';
import { t } from '../../i18n';
import { player } from '../../state/player';
import { CHALLENGE_ICONS, header, iconButton, tap, tierTag, worldName } from '../components';
import { animate, h } from '../dom';
import { playLevel } from '../flow';
import { icon } from '../icons';
import { showScreen, type Scope } from '../router';
import { homeScreen } from './home';

const SWIPE_DISTANCE = 60;

export function levelsScreen(scope: Scope, initialWorld: number) {
  let worldIndex = initialWorld;
  const titleText = h('span', {});
  const strip = h('div', { class: 'world-icons' });
  const meta = h('div', { class: 'levels-meta' });
  const grid = h('div', { class: 'levels-grid' });
  const previous = iconButton('chevron_left', t('a11y.previousWorld'), () => show(worldIndex - 1));
  const next = iconButton('chevron_right', t('a11y.nextWorld'), () => show(worldIndex + 1));

  function levelTile(level: Level) {
    const unlocked = player.isUnlocked(level.number);
    const completed = player.isCompleted(level.number);
    const isCurrent = unlocked && !completed;
    const state = completed ? 'done' : isCurrent ? 'current' : 'locked';
    return h(
      'button',
      {
        class: `level-tile ${state}`,
        type: 'button',
        disabled: !unlocked,
        onclick: tap(() => playLevel(level)),
      },
      h(
        'div',
        { class: 'level-thumb' },
        h('img', { src: level.thumbUrl, alt: '', loading: 'lazy' }),
        tierTag(level.tier),
        completed ? h('span', { class: 'done-badge' }, icon('check')) : null,
        !unlocked ? h('div', { class: 'lock' }, icon('lock')) : null,
        isCurrent ? h('span', { class: 'play-badge' }, icon('play_arrow'), t('levels.play')) : null,
      ),
      h(
        'div',
        { class: 'level-caption' },
        h('span', { class: 'mono' }, t('levels.level', { level: level.number })),
        h('span', { class: 'icons' }, ...level.challenges.map((c) => icon(CHALLENGE_ICONS[c]))),
      ),
    );
  }

  function show(index: number) {
    if (index < 0 || index >= WORLDS.length) return;
    const direction = index > worldIndex ? 'slide-left' : index < worldIndex ? 'slide-right' : '';
    worldIndex = index;
    const world = WORLDS[index];
    const levels = levelsInWorld(index);
    root.style.setProperty('--world', world.color);
    titleText.textContent = worldName(world);
    previous.hidden = index === 0;
    next.hidden = index === WORLDS.length - 1;

    strip.replaceChildren(
      ...WORLDS.map((w, i) => {
        const finished = player.completedInWorld(i) === levelsInWorld(i).length;
        return h(
          'button',
          {
            class: `world-icon ${i === index ? 'current' : ''} ${finished ? 'done' : ''}`,
            type: 'button',
            style: `--c:${w.color}`,
            'aria-label': worldName(w),
            onclick: tap(() => show(i)),
          },
          h('span', { class: 'bubble' }, icon(w.icon)),
          h('span', { class: 'dot' }),
        );
      }),
    );
    meta.replaceChildren(
      h(
        'span',
        {},
        t('levels.progress', {
          world: index + 1,
          done: player.completedInWorld(index),
          total: levels.length,
        }),
      ),
      h('span', {}, t('levels.swipeHint')),
    );
    grid.replaceChildren(...levels.map(levelTile));
    if (direction) animate(grid, direction);
  }

  const scroll = h('div', { class: 'levels-scroll' }, grid);
  let swipeStart: { x: number; y: number } | null = null;
  let suppressClick = false;
  scroll.addEventListener('pointerdown', (event) => {
    swipeStart = { x: event.clientX, y: event.clientY };
    suppressClick = false;
  });
  scroll.addEventListener('pointerup', (event) => {
    if (!swipeStart) return;
    const dx = event.clientX - swipeStart.x;
    const dy = event.clientY - swipeStart.y;
    swipeStart = null;
    if (Math.abs(dx) < SWIPE_DISTANCE || Math.abs(dx) < Math.abs(dy)) return;
    suppressClick = true;
    show(worldIndex + (dx < 0 ? 1 : -1));
  });
  // A swipe must not also open the level the finger started on.
  scroll.addEventListener(
    'click',
    (event) => {
      if (!suppressClick) return;
      suppressClick = false;
      event.stopPropagation();
    },
    true,
  );

  const root = h(
    'div',
    { class: 'screen' },
    header(
      scope,
      iconButton('arrow_back', t('a11y.back'), () => showScreen(homeScreen)),
      [titleText],
    ),
    h('section', { class: 'world-strip' }, previous, strip, next),
    meta,
    scroll,
  );
  show(worldIndex);
  return root;
}
