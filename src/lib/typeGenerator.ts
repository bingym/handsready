import { parse, isLosslessNumber } from 'lossless-json';

export type Language = 'TypeScript' | 'Go' | 'Java';
const reserved = new Set(
  'abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient try void volatile while true false null record var yield clone finalize getClass hashCode notify notifyAll toString wait'.split(
    ' ',
  ),
);

function nameFor(s: string) {
  const words = s.match(/[a-zA-Z0-9]+/g) ?? [];
  const value = words.map((w) => w[0].toUpperCase() + w.slice(1)).join('');
  return /^[A-Z]/.test(value) ? value : 'Field' + value;
}
function unique(name: string, used: Set<string>) {
  let value = name;
  for (let n = 2; used.has(value); n++) value = name + n;
  used.add(value);
  return value;
}
export function generateTypes(input: string, language: Language, root: string) {
  if (!/^[A-Z][A-Za-z0-9_]*$/.test(root))
    throw new Error('Start the type name with an uppercase letter and use letters, digits or underscores.');
  const ts = language === 'TypeScript',
    go = language === 'Go';
  const names = new Set([
    'String',
    'Object',
    'Long',
    'Double',
    'Boolean',
    'Array',
    'Record',
    'List',
    'BigInteger',
    'BigDecimal',
  ]);
  if (names.has(root)) throw new Error('Choose a name that does not shadow a built-in type.');
  const blocks: string[] = [];
  const unknown = ts ? 'unknown' : go ? 'any' : 'Object';
  const types: Record<string, string> = ts
    ? { string: 'string', boolean: 'boolean', int: 'number', float: 'number', big: 'number' }
    : go
      ? { string: 'string', boolean: 'bool', int: 'int64', float: 'float64', big: 'json.Number' }
      : {
          string: 'String',
          boolean: 'Boolean',
          int: 'Long',
          float: 'java.math.BigDecimal',
          big: 'java.math.BigInteger',
        };
  function infer(values: unknown[], hint: string, optional = false): string {
    const groups = new Map<string, unknown[]>();
    for (const v of values) {
      let kind: string = Array.isArray(v) ? 'array' : typeof v;
      if (v === null) continue;
      if (isLosslessNumber(v)) {
        if (/[.eE]/.test(v.value)) kind = 'float';
        else {
          const n = BigInt(v.value);
          kind = BigInt.asIntN(64, n) === n ? 'int' : 'big';
        }
      }
      const list = groups.get(kind) ?? [];
      list.push(v);
      groups.set(kind, list);
    }
    const nullable = values.includes(null);
    if (!groups.size) return ts && nullable ? 'null' : unknown;
    if (groups.has('float') || groups.has('big')) groups.delete('int');
    const parts: string[] = [];
    for (const [kind, samples] of groups) {
      if (kind === 'array') {
        const inner = infer(samples.flat(), hint + 'Item');
        parts.push(ts ? 'Array<' + inner + '>' : go ? '[]' + inner : 'java.util.List<' + inner + '>');
      } else if (kind === 'object') {
        const name = unique(hint, names);
        const rows = samples as Record<string, unknown>[];
        const used = new Set(reserved);
        const fields = new Map<string, unknown[]>();
        for (const row of rows)
          for (const [key, value] of Object.entries(row)) {
            const list = fields.get(key) ?? [];
            list.push(value);
            fields.set(key, list);
          }
        const lines = Array.from(fields, ([key, items]) => {
          const missing = items.length < rows.length;
          const field = nameFor(key);
          const type = infer(items, field, missing);
          if (ts)
            return (
              '  ' +
              (/^[A-Za-z_$][\w$]*$/.test(key) ? key : JSON.stringify(key)) +
              (missing ? '?' : '') +
              ': ' +
              type +
              ';'
            );
          if (go) {
            if (!key || /[,\\\p{Cc}"\x60]/u.test(key) || key === '-')
              throw new Error('Go JSON struct tags cannot represent key ' + JSON.stringify(key));
            const tag = 'json:"' + key + (missing ? ',omitempty' : '') + '"';
            return '  ' + unique(field, used) + ' ' + type + ' `' + tag + '`';
          }
          const javaKey = unique(
            /^[a-zA-Z_$][\w$]*$/.test(key) && key !== '_' ? key : field[0].toLowerCase() + field.slice(1),
            used,
          );
          const annotation =
            javaKey === key
              ? ''
              : '@com.fasterxml.jackson.annotation.JsonProperty(' + JSON.stringify(key) + ') ';
          return '  ' + annotation + type + ' ' + javaKey;
        });
        blocks.unshift(
          ts
            ? 'export interface ' + name + ' {\n' + lines.join('\n') + '\n}'
            : go
              ? 'type ' + name + ' struct {\n' + lines.join('\n') + '\n}'
              : 'record ' + name + '(\n' + lines.join(',\n') + '\n) {}',
        );
        parts.push(name);
      } else parts.push(types[kind]);
    }
    if (ts) return [...new Set(nullable ? [...parts, 'null'] : parts)].join(' | ');
    if (parts.length !== 1) return unknown;
    const type = parts[0];
    return go && (optional || nullable) && !type.startsWith('[]') ? '*' + type : type;
  }
  const value = parse(input);
  const isObject =
    value !== null && typeof value === 'object' && !Array.isArray(value) && !isLosslessNumber(value);
  if (!isObject) names.add(root);
  const main = infer([value], root);
  if (!isObject)
    blocks.unshift(
      ts
        ? 'export type ' + root + ' = ' + main + ';'
        : go
          ? 'type ' + root + ' ' + main
          : 'record ' + root + '(' + main + ' value) {}',
    );
  if (go) {
    if (blocks.some((s) => s.includes('json.Number'))) blocks.unshift('import "encoding/json"');
    blocks.unshift('package model');
  }
  return blocks.join('\n\n');
}
