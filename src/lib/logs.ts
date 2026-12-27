import { parse, stringify } from 'lossless-json';

export const levels = ['ERROR', 'WARN', 'INFO', 'DEBUG', 'TRACE', 'OTHER'] as const;
export type Level = (typeof levels)[number];
export const defaultFilter = { search: '', level: 'All', regex: false, from: '', to: '' };
export type LogFilter = typeof defaultFilter;
export const pageSize = 100;
export function levelOf(line: string): Level {
  const declared = line.match(/\b(?:level|severity|log_level)["']?\s*[:=]\s*["']?(\w+)/i)?.[1];
  const name = (declared ?? line)
    .match(/\b(ERROR|ERR|FATAL|SEVERE|CRITICAL|WARN(?:ING)?|INFO|DEBUG|TRACE)\b/i)?.[1]
    .toUpperCase();
  if (!name) return 'OTHER';
  if (name.startsWith('WARN')) return 'WARN';
  if (name === 'INFO' || name === 'DEBUG' || name === 'TRACE') return name;
  return 'ERROR';
}
export function logFilter(filter: LogFilter) {
  const pattern = filter.regex ? new RegExp(filter.search, 'i') : undefined;
  const keyword = filter.search.toLowerCase();
  if (filter.from && filter.to && filter.from > filter.to)
    throw new Error('Start time is later than end time.');
  return (line: string) => {
    if (filter.level !== 'All' && filter.level !== levelOf(line)) return false;
    if (pattern ? !pattern.test(line) : !line.toLowerCase().includes(keyword)) return false;
    if (filter.from || filter.to) {
      const date = line.match(/\d{4}-\d\d-\d\d[ T]\d\d:\d\d(?::\d\d)?/)?.[0].replace(' ', 'T');
      if (
        !date ||
        (filter.from && date.slice(0, filter.from.length) < filter.from) ||
        (filter.to && date.slice(0, filter.to.length) > filter.to)
      )
        return false;
    }
    return true;
  };
}

export async function readLines(source: Blob, consume: (line: string) => void) {
  const reader = source.stream().pipeThrough(new TextDecoderStream()).getReader();
  let pending = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const lines = (pending + value).split('\n');
      pending = lines.pop()!;
      for (const line of lines) consume(line.replace(/\r$/, ''));
    }
    if (pending) consume(pending.replace(/\r$/, ''));
  } finally {
    reader.releaseLock();
  }
}

export function lineDetails(line: string) {
  const start = line.search(/[{[]/);
  const end = Math.max(line.lastIndexOf('}'), line.lastIndexOf(']'));
  const trace = line.match(/["']?(?:trace[_-]?id|request[_-]?id)["']?\s*[:=]\s*["']?([\w.-]+)/i)?.[1];
  if (end > start) {
    const object = line.indexOf('{');
    for (const i of new Set([start, object])) {
      if (i < 0) continue;
      try {
        return { trace, json: stringify(parse(line.slice(i, end + 1)), null, 2) };
      } catch {
        continue;
      }
    }
  }
  return { trace };
}
export type LogPage = {
  total: number;
  count: number;
  page: number;
  rows: { number: number; text: string; level: Level; context: string }[];
};
