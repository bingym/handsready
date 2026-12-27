import { useSyncExternalStore } from 'react';
import { toolData } from '../data/toolData.ts';
import type { SingleFunc } from '../types/index.ts';

export const allTools = toolData.flatMap((group) => group.Data);
const byPath = new Map(allTools.map((t) => [t.Path, t]));
const searchIndex = new Map(
  toolData.flatMap((group) =>
    group.Data.map(
      (tool) =>
        [
          tool.Path,
          [tool.Name, tool.Description, tool.Path, group.Name, group.Keywords, ...(tool.Keywords ?? [])]
            .join(' ')
            .toLowerCase(),
        ] as const,
    ),
  ),
);
export function matchesTool(query: string) {
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return (tool: SingleFunc) => words.every((word) => searchIndex.get(tool.Path)?.includes(word));
}
export function toolsFor(paths: string[]): SingleFunc[] {
  return paths.flatMap((path) => byPath.get(path) ?? []);
}
const key = 'handsready.navigation.v1';
type Navigation = { favorites: string[]; recent: string[] };
const empty: Navigation = { favorites: [], recent: [] };
function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? 'null');
    function list(input: unknown) {
      if (!Array.isArray(input)) return [];
      return [
        ...new Set(input.filter((item): item is string => typeof item === 'string' && byPath.has(item))),
      ];
    }
    return { favorites: list(saved?.favorites), recent: list(saved?.recent).slice(0, 6) };
  } catch {
    return empty;
  }
}
let state = read();
const listeners = new Set<() => void>();
function notify() {
  listeners.forEach((fn) => fn());
}
function sync(event: StorageEvent) {
  if (event.key === key || event.key === null) {
    state = read();
    notify();
  }
}
function subscribe(fn: () => void) {
  if (!listeners.size) window.addEventListener('storage', sync);
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
    if (!listeners.size) window.removeEventListener('storage', sync);
  };
}
export function useToolNavigation() {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => empty,
  );
}
function update(patch: Partial<Navigation>) {
  state = { ...state, ...patch };
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    /* In-memory fallback for blocked storage. */
  }
  notify();
}
export function favorite(path: string) {
  if (!byPath.has(path)) return;
  update({
    favorites: state.favorites.includes(path)
      ? state.favorites.filter((p) => p !== path)
      : [...state.favorites, path],
  });
}
export function visit(path: string) {
  if (!byPath.has(path) || state.recent[0] === path) return;
  update({ recent: [path, ...state.recent.filter((p) => p !== path)].slice(0, 6) });
}
export function clearRecent() {
  update({ recent: [] });
}
