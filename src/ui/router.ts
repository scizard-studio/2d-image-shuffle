export class Scope {
  private readonly cleanups: (() => void)[] = [];

  onDispose(cleanup: () => void) {
    this.cleanups.push(cleanup);
  }

  dispose() {
    this.cleanups.splice(0).forEach((cleanup) => cleanup());
  }
}

export type ScreenFactory = (scope: Scope) => HTMLElement;

export const appRoot = document.getElementById('app') as HTMLElement;

let current: { root: HTMLElement; scope: Scope } | null = null;

export function showScreen(factory: ScreenFactory) {
  closeAllPopups();
  current?.scope.dispose();
  current?.root.remove();
  const scope = new Scope();
  const root = factory(scope);
  appRoot.prepend(root);
  current = { root, scope };
}

const openPopups = new Set<() => void>();

/** Opens a modal overlay; the builder receives `close` and a scope disposed when it closes. */
export function openPopup(build: (close: () => void, scope: Scope) => HTMLElement) {
  const scope = new Scope();
  let closed = false;
  const overlay = document.createElement('div');
  overlay.className = 'overlay';
  const close = () => {
    if (closed) return;
    closed = true;
    openPopups.delete(close);
    scope.dispose();
    overlay.classList.add('closing');
    overlay.addEventListener('animationend', () => overlay.remove(), { once: true });
  };
  overlay.append(build(close, scope));
  appRoot.append(overlay);
  openPopups.add(close);
  return close;
}

export function closeAllPopups() {
  [...openPopups].forEach((close) => close());
}
