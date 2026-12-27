import { exec } from 'jsonpath-rfc9535';
import { isLosslessNumber, parse, stringify } from 'lossless-json';

function record(item: unknown): item is Record<string, unknown> {
  return item !== null && typeof item === 'object' && !isLosslessNumber(item) && !Array.isArray(item);
}
function display(item: unknown) {
  return typeof item === 'string' ? item : (stringify(item) ?? '');
}
export function queryJson(input: string, path: string) {
  const exact = parse(input);
  const native = JSON.parse(input);
  const matches: unknown[] = [];
  const paths: string[] = [];
  let size = 0;
  // Resolve matched paths against the original numeric tokens for display and export.
  exec(native, path.trim(), (_, segments) => {
    const value = segments.reduce<unknown>((node, key) => (node as Record<string, unknown>)[key], exact);
    const label = '$' + segments.map((key) => '[' + JSON.stringify(key) + ']').join('');
    size += display(value).length + label.length;
    if (matches.length >= 10000 || size > 5000000)
      throw new Error(
        'Result too large. Narrow the query to at most 10,000 results and 5 million characters.',
      );
    matches.push(value);
    paths.push(label);
  });
  const flat = matches.length === 1 && Array.isArray(matches[0]);
  const rows: unknown[] = flat ? (matches[0] as unknown[]) : matches;
  const sample = rows.slice(0, 100);
  const objects = sample.length > 0 && sample.every(record);
  const keys = objects ? [...new Set(sample.flatMap((item) => Object.keys(item)))].slice(0, 24) : [];
  const table = sample.map((row, index) => [
    flat ? paths[0] + '[' + index + ']' : paths[index],
    ...(keys.length && record(row)
      ? keys.map((k) => (Object.hasOwn(row, k) ? display(row[k]) : ''))
      : [display(row)]),
  ]);
  const values = rows.map(display);
  return {
    count: matches.length,
    rowCount: rows.length,
    keys: keys.length ? keys : ['Value'],
    table,
    json: stringify(matches, null, 2)!,
    lines: values.join('\n'),
    paths: paths.join('\n'),
    sql: values.length ? '(' + values.map((s) => "'" + s.replaceAll("'", "''") + "'").join(', ') + ')' : '',
  };
}
