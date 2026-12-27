import { parse, stringify } from 'lossless-json';

// Only hand native objects to the interactive tree when it can round-trip the numbers.
export function formatJson(input: string) {
  const value = parse(input.trim());
  const compact = stringify(value)!;
  const native = JSON.parse(compact);
  const tree = native !== null && typeof native === 'object' && JSON.stringify(native) === compact;
  return { compact, pretty: stringify(value, null, 2)!, tree: tree ? native : undefined };
}

export function unescapeJson(text: string) {
  const trimmed = text.trim();
  const value = JSON.parse(trimmed.startsWith('"') ? trimmed : '"' + trimmed + '"');
  if (typeof value !== 'string') throw new Error('Expected an escaped string');
  return value;
}
