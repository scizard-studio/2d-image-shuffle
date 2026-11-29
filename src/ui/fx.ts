import { CONFIG } from '../config/game.config';
import { sfx } from '../audio/sfx';
import { h } from './dom';
import { icon } from './icons';
import { appRoot } from './router';

const CONFETTI_COLORS = ['#F5A623', '#34D399', '#38BDF8', '#FB923C', '#818CF8', '#F43F5E'];

function fxLayer() {
  const layer = h('div', { class: 'fx-layer' });
  appRoot.append(layer);
  return layer;
}

function centerOf(element: Element) {
  const rect = element.getBoundingClientRect();
  const root = appRoot.getBoundingClientRect();
  return { x: rect.left - root.left + rect.width / 2, y: rect.top - root.top + rect.height / 2 };
}

export function toast(text: string, tone: 'info' | 'warn' = 'info') {
  const element = h(
    'div',
    { class: 'toast glass', style: tone === 'warn' ? 'color: var(--hard)' : '' },
    text,
  );
  appRoot.append(element);
  element.addEventListener('animationend', () => element.remove(), { once: true });
}

export function floatText(container: HTMLElement, text: string) {
  const element = h('div', { class: 'float-text' }, text);
  container.append(element);
  element.addEventListener('animationend', () => element.remove(), { once: true });
}

/** Flies coin icons from one element to another, calling onArrive once the first lands. */
export function flyCoins(from: Element, to: Element | null, count: number, onArrive: () => void) {
  if (!to) {
    onArrive();
    return;
  }
  const layer = fxLayer();
  const start = centerOf(from);
  const end = centerOf(to);
  let arrived = false;
  const coins = Math.min(12, Math.max(4, Math.round(count / 5)));
  for (let i = 0; i < coins; i++) {
    const coin = h('div', { class: 'flying-coin' }, icon('coin'));
    coin.style.left = `${start.x - 13}px`;
    coin.style.top = `${start.y - 13}px`;
    layer.append(coin);
    const spreadX = (Math.random() - 0.5) * 120;
    const spreadY = (Math.random() - 0.5) * 80;
    const animation = coin.animate(
      [
        { transform: 'translate(0, 0) scale(0.6)', opacity: 0 },
        { transform: `translate(${spreadX}px, ${spreadY}px) scale(1.1)`, opacity: 1, offset: 0.3 },
        {
          transform: `translate(${end.x - start.x}px, ${end.y - start.y}px) scale(0.7)`,
          opacity: 1,
        },
      ],
      {
        duration: 750 + i * 40,
        delay: i * 45,
        easing: 'cubic-bezier(0.5, 0, 0.3, 1)',
        fill: 'forwards',
      },
    );
    animation.onfinish = () => {
      coin.remove();
      sfx.coin();
      if (!arrived) {
        arrived = true;
        onArrive();
      }
      if (i === coins - 1) layer.remove();
    };
  }
}

export function confetti() {
  const layer = fxLayer();
  const width = appRoot.clientWidth;
  const height = appRoot.clientHeight;
  for (let i = 0; i < CONFIG.juice.confettiCount; i++) {
    const piece = h('div', { class: 'confetti' });
    piece.style.left = `${Math.random() * width}px`;
    piece.style.background = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
    layer.append(piece);
    const drift = (Math.random() - 0.5) * 160;
    piece.animate(
      [
        { transform: 'translate(0, 0) rotate(0deg)', opacity: 1 },
        {
          transform: `translate(${drift}px, ${height + 40}px) rotate(${720 * (Math.random() + 0.5)}deg)`,
          opacity: 0.9,
        },
      ],
      {
        duration: 1800 + Math.random() * 1400,
        delay: Math.random() * 400,
        easing: 'cubic-bezier(0.2, 0.6, 0.4, 1)',
      },
    ).onfinish = () => piece.remove();
  }
  window.setTimeout(() => layer.remove(), 4000);
}
