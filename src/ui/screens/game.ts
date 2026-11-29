import { CONFIG, type Challenge } from '../../config/game.config';
import { sfx } from '../../audio/sfx';
import type { BoardScene } from '../../game/BoardScene';
import { loadLevelTexture } from '../../game/levelImages';
import { getLevel, type Level } from '../../game/levels';
import { LevelSession } from '../../game/LevelSession';
import { game, startBoard, stopBoard, toCanvasRect } from '../../game/phaserGame';
import { formatTime, t } from '../../i18n';
import { SwapPuzzle } from '../../puzzle/SwapPuzzle';
import { player } from '../../state/player';
import { button, challengeChips, costBadge, header, iconButton, tierTag } from '../components';
import { animate, h } from '../dom';
import { playLevel } from '../flow';
import { confetti, floatText, toast } from '../fx';
import { icon } from '../icons';
import { openFail, openFailed, openPause, openWin, openWorldUnlocked } from '../popups/gamePopups';
import { showScreen, type Scope } from '../router';
import { homeScreen } from './home';
import { levelsScreen } from './levels';

export function gameScreen(scope: Scope, level: Level) {
  const puzzle = new SwapPuzzle(level.grid);
  const session = new LevelSession(level, puzzle.minSwaps());
  let board: BoardScene | null = null;

  // ---------- Challenge bar ----------
  const chips = h('div', { class: 'challenge-chips' });
  const movesValue = h('span', { class: 'mono' });
  const movesChip = h(
    'div',
    { class: 'challenge-chip glass' },
    icon('swap_horiz'),
    h('span', { class: 'name' }, t('game.moves')),
    movesValue,
  );
  const timeValue = h('span', { class: 'mono' });
  const timeChip = h('div', { class: 'challenge-chip glass' }, icon('schedule'), timeValue);
  if (session.limits.moves !== null) chips.append(movesChip);
  if (session.limits.seconds !== null) chips.append(timeChip);

  const streakFill = h('div', { class: 'fill' });
  const streakSeconds = h('span', { class: 'seconds mono' });
  const streakBar = h(
    'div',
    { class: 'streak-bar glass' },
    icon('bolt'),
    h('div', { class: 'track' }, streakFill),
    streakSeconds,
  );

  const renderHud = () => {
    const { warnings } = CONFIG;
    if (session.limits.moves !== null) {
      movesValue.textContent = String(Math.max(0, session.movesLeft));
      movesChip.classList.toggle('warn', session.movesLeft <= warnings.moves);
    }
    if (session.limits.seconds !== null) {
      timeValue.textContent = formatTime(session.timeLeft);
      timeChip.classList.toggle('warn', session.started && session.timeLeft <= warnings.seconds);
    }
    if (session.limits.streakSeconds !== null) {
      streakFill.style.transform = `scaleX(${session.streakLeft / session.limits.streakSeconds})`;
      streakSeconds.textContent = `${session.streakLeft.toFixed(1)}s`;
      streakBar.classList.toggle(
        'warn',
        session.active && session.streakLeft <= warnings.streakSeconds,
      );
    }
  };

  // ---------- Board area & peek ----------
  const boardArea = h('div', { class: 'board-area' });
  const peekButton = button(
    'primary',
    [icon('visibility'), t('game.peek'), costBadge(CONFIG.coins.peekCost)],
    () => {
      if (!board || board.peeking || session.outcome !== 'playing') return;
      if (!player.spendCoins(CONFIG.coins.peekCost)) {
        sfx.denied();
        animate(peekButton, 'denied');
        toast(t('game.notEnoughCoins'), 'warn');
        return;
      }
      const duration = CONFIG.peek.durationSeconds * 1000;
      sfx.peekOpen();
      board.peek(duration);
      const bar = h('div', {});
      const timer = h('div', { class: 'peek-timer' }, bar);
      boardArea.append(timer);
      bar.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], {
        duration,
        easing: 'linear',
      });
      window.setTimeout(() => {
        timer.remove();
        sfx.peekClose();
      }, duration);
    },
  );

  // ---------- Flow ----------
  const goHome = () => showScreen(homeScreen);
  const goLevels = () => showScreen((s) => levelsScreen(s, level.worldIndex));
  const restart = () => playLevel(level);

  /** Leaving after the first move costs a life, like giving up. */
  const leave = (then: () => void) => {
    if (session.started && session.outcome === 'playing') {
      player.failAttempt(level.number);
      sfx.heartBreak();
    }
    then();
  };

  const pause = () => {
    if (session.outcome !== 'playing' || session.paused) return;
    session.paused = true;
    openPause(session, {
      resume: () => (session.paused = false),
      restart: () => leave(restart),
      quit: () => leave(goHome),
    });
  };

  const giveUp = () => {
    player.failAttempt(level.number);
    sfx.heartBreak();
    openFailed(restart, goHome);
  };

  session.on((event) => {
    switch (event.type) {
      case 'change':
        renderHud();
        break;
      case 'streak':
        animate(streakBar, 'flash');
        if (event.count >= CONFIG.juice.streakPopupMinCount) {
          sfx.streak(event.count);
          floatText(boardArea, t('game.streak', { count: event.count }));
        }
        break;
      case 'warningTick': {
        const left = event.challenge === 'time' ? session.timeLeft : session.streakLeft;
        const range =
          event.challenge === 'time' ? CONFIG.warnings.seconds : CONFIG.warnings.streakSeconds;
        sfx.tick(1 - left / range);
        break;
      }
      case 'fail':
        board?.showFail();
        sfx.fail();
        window.setTimeout(() => openFail(session, giveUp), 650);
        break;
      case 'resumed':
        board?.clearFail();
        break;
      case 'win': {
        board?.showWin();
        sfx.win();
        confetti();
        const { reward, firstTime } = player.winLevel(level);
        const next = getLevel(level.number + 1) ?? null;
        const toNext = () => {
          if (!next) return;
          if (firstTime && next.worldIndex !== level.worldIndex) {
            openWorldUnlocked(next.world, () => playLevel(next));
          } else {
            playLevel(next);
          }
        };
        window.setTimeout(
          () => openWin(level, reward, next, { next: toNext, levels: goLevels }),
          900,
        );
        break;
      }
    }
  });

  // ---------- Layout ----------
  const titleParts: (Node | string)[] = [t('game.title', { level: level.number })];
  const tag = tierTag(level.tier);
  if (tag) titleParts.push(tag);

  const root = h(
    'div',
    { class: 'screen see-through' },
    header(scope, iconButton('pause', t('a11y.pause'), pause), titleParts, 'game-header'),
    h(
      'section',
      { class: 'challenge-bar' },
      chips,
      session.limits.streakSeconds !== null ? streakBar : null,
    ),
    boardArea,
    h('footer', { class: 'game-footer' }, peekButton),
  );
  renderHud();
  showIntro(boardArea, level, session);

  // ---------- Board start, game loop & lifecycle ----------
  let disposed = false;
  void loadLevelTexture(game.textures, level).then(() => {
    if (disposed) return;
    board = startBoard({
      level,
      puzzle,
      area: toCanvasRect(boardArea),
      handlers: {
        canInteract: () => session.outcome === 'playing' && !session.paused,
        onFirstTouch: () => session.start(),
        onMove: (placed) => session.recordMove(placed),
        onSettled: (solved) => session.settle(solved),
        onReady: () => undefined,
      },
    });
  });

  const resize = new ResizeObserver(() => board?.layout(toCanvasRect(boardArea)));
  resize.observe(boardArea);

  let last = performance.now();
  let frame = requestAnimationFrame(function loop(now) {
    session.update(Math.min(0.1, (now - last) / 1000));
    last = now;
    frame = requestAnimationFrame(loop);
  });

  const onVisibility = () => {
    if (document.hidden) pause();
  };
  document.addEventListener('visibilitychange', onVisibility);

  scope.onDispose(() => {
    disposed = true;
    cancelAnimationFrame(frame);
    resize.disconnect();
    document.removeEventListener('visibilitychange', onVisibility);
    stopBoard();
  });

  return root;
}

function showIntro(container: HTMLElement, level: Level, session: LevelSession) {
  const values: Partial<Record<Challenge, string>> = {};
  if (session.limits.moves !== null) values.moves = String(session.limits.moves);
  if (session.limits.seconds !== null) values.time = formatTime(session.limits.seconds);
  if (session.limits.streakSeconds !== null) {
    values.streak = t('challenge.streakValue', {
      seconds: Math.round(session.limits.streakSeconds),
    });
  }
  const tag = tierTag(level.tier);
  const card = h(
    'div',
    { class: 'intro-card glass', style: `animation-duration:${CONFIG.juice.introMs}ms` },
    h('div', { class: 'display' }, t('game.title', { level: level.number })),
    tag,
    h('div', { class: 'intro-challenges' }, ...challengeChips(level.challenges, values)),
  );
  const holder = h(
    'div',
    {
      style:
        'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;z-index:2',
    },
    card,
  );
  container.append(holder);
  card.addEventListener('animationend', () => holder.remove(), { once: true });
  if (level.tier === 'hard' || level.tier === 'superHard') {
    sfx.hardSting(level.tier === 'superHard');
  } else {
    sfx.popup();
  }
}
