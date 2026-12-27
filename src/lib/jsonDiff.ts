import { parse, stringify, isLosslessNumber, splitNumber, compareLosslessNumber } from 'lossless-json';

type Change = { path: string; kind: 'Added' | 'Removed' | 'Changed'; before?: string; after?: string };

function object(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value) && !isLosslessNumber(value);
}

function read(side: string, input: string) {
  try {
    return parse(input);
  } catch (error) {
    throw new Error(side + ' · ' + (error instanceof Error ? error.message : 'Invalid JSON'));
  }
}

export function diffJson(left: string, right: string, ignored: string, unordered: boolean) {
  const skip = new Set(
    ignored
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  );
  const changes: Change[] = [];

  // Sort normalized entries, preserving duplicate counts and number precision.
  function canonical(item: unknown): string {
    if (isLosslessNumber(item)) {
      const { sign, digits, exponent } = splitNumber(item.value);
      return sign + (digits.replace(/0+$/, '') || '0') + 'e' + exponent;
    }
    if (Array.isArray(item)) return '[' + item.map(canonical).sort().join(',') + ']';
    if (object(item))
      return (
        '{' +
        Object.keys(item)
          .filter((k) => !skip.has(k))
          .sort()
          .map((k) => JSON.stringify(k) + ':' + canonical(item[k]))
          .join(',') +
        '}'
      );
    return JSON.stringify(item);
  }

  function walk(a: unknown, b: unknown, path: string) {
    if (a === b) return;
    if (isLosslessNumber(a) && isLosslessNumber(b) && compareLosslessNumber(a, b) === 0) return;
    if (object(a) && object(b)) {
      for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
        if (skip.has(key)) continue;
        const segment = /^[a-zA-Z_$][\w$]*$/.test(key) ? '.' + key : '[' + JSON.stringify(key) + ']';
        walk(
          Object.hasOwn(a, key) ? a[key] : undefined,
          Object.hasOwn(b, key) ? b[key] : undefined,
          path + segment,
        );
      }
      return;
    }
    if (Array.isArray(a) && Array.isArray(b)) {
      if (!unordered) {
        for (let i = 0; i < Math.max(a.length, b.length); i++) walk(a[i], b[i], path + '[' + i + ']');
        return;
      }
      if (canonical(a) === canonical(b)) return;
    }
    changes.push({
      path,
      kind: a === undefined ? 'Added' : b === undefined ? 'Removed' : 'Changed',
      before: stringify(a),
      after: stringify(b),
    });
  }
  walk(read('Original', left), read('Updated', right), '$');
  return changes;
}
