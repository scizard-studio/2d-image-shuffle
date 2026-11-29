import { en, type TextKey } from './en';

const strings: Record<TextKey, string> = en;

export function t(key: TextKey, params: Record<string, string | number> = {}) {
  return strings[key].replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  );
}

export function formatTime(totalSeconds: number) {
  const seconds = Math.max(0, Math.ceil(totalSeconds));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
