import { h } from './dom';

// Material Symbols (Apache 2.0, see public/licenses), bundled so the game works offline.
const svgs = import.meta.glob<string>('./icons/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
});

export type IconName =
  | 'all_inclusive'
  | 'arrow_back'
  | 'bolt'
  | 'casino'
  | 'check'
  | 'chevron_left'
  | 'chevron_right'
  | 'close'
  | 'coin'
  | 'favorite'
  | 'grid_view'
  | 'heart_broken'
  | 'info'
  | 'landscape'
  | 'local_florist'
  | 'location_city'
  | 'lock'
  | 'logout'
  | 'pause'
  | 'pets'
  | 'photo_camera'
  | 'play_arrow'
  | 'play_circle'
  | 'refresh'
  | 'replay'
  | 'rocket_launch'
  | 'restaurant'
  | 'schedule'
  | 'scuba_diving'
  | 'settings'
  | 'swap_horiz'
  | 'visibility'
  | 'volume_off'
  | 'volume_up';

export function icon(name: IconName) {
  const element = h('span', { class: 'icon', 'aria-hidden': 'true' });
  element.innerHTML = svgs[`./icons/${name}.svg`];
  return element;
}
