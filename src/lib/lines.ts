export const defaults = {
  split: '',
  trim: true,
  blanks: true,
  unique: true,
  filter: '',
  exclude: false,
  order: 'Original',
  find: '',
  replace: '',
  casing: 'Unchanged',
  prefix: '',
  suffix: '',
  format: 'Lines',
  delimiter: ', ',
};

export function transformLines(input: string, options: typeof defaults) {
  const o = options;
  let rows = input ? input.split(o.split || /\r\n?|\n/) : [];
  if (o.trim) rows = rows.map((s) => s.trim());
  if (o.find) rows = rows.map((s) => s.split(o.find).join(o.replace));
  if (o.casing === 'UPPERCASE') rows = rows.map((s) => s.toUpperCase());
  if (o.casing === 'lowercase') rows = rows.map((s) => s.toLowerCase());
  if (o.blanks) rows = rows.filter((s) => s.trim());
  if (o.filter) rows = rows.filter((s) => s.includes(o.filter) !== o.exclude);
  if (o.unique) rows = [...new Set(rows)];
  if (o.order === 'Reverse') rows.reverse();
  if (o.order === 'Numeric') rows.sort(new Intl.Collator(undefined, { numeric: true }).compare);
  if (o.order === 'A–Z' || o.order === 'Z–A') {
    rows.sort((a, b) => a.localeCompare(b));
    if (o.order === 'Z–A') rows.reverse();
  }
  rows = rows.map((s) => o.prefix + s + o.suffix);
  const value =
    o.format === 'JSON array'
      ? JSON.stringify(rows, null, 2)
      : o.format === 'SQL IN'
        ? rows.length
          ? '(' + rows.map((s) => "'" + s.replaceAll("'", "''") + "'").join(', ') + ')'
          : ''
        : rows.join(o.format === 'Join' ? o.delimiter : '\n');
  return { value, count: rows.length };
}
