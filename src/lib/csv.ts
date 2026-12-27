import Papa from 'papaparse';
import { isLosslessNumber, parse, stringify } from 'lossless-json';

function cell(value: unknown) {
  if (value == null) return '';
  return typeof value === 'string' ? value : stringify(value)!;
}

export function convertCsv(
  input: string,
  toJson: boolean,
  delimiter: string,
  header: boolean,
  protect: boolean,
) {
  if (toJson) {
    const result = Papa.parse<string[]>(input, {
      delimiter,
      delimitersToGuess: [',', '\t', ';', '|'],
      skipEmptyLines: true,
    });
    const issue = result.errors.find((e) => e.code !== 'UndetectableDelimiter');
    if (issue) throw new Error(issue.message + (issue.row == null ? '' : ' at row ' + (issue.row + 1)));
    const rows = result.data;
    if (!rows.length) throw new Error('No rows found');
    const keys = header ? rows.shift()! : rows[0].map((_, i) => 'column' + (i + 1));
    if (keys.some((k) => !k.trim()) || new Set(keys).size !== keys.length)
      throw new Error('Use unique, non-empty column names or disable the header option.');
    const records = rows.map((row, i) => {
      if (row.length !== keys.length)
        throw new Error(
          'Row ' + (i + (header ? 2 : 1)) + ' has ' + row.length + ' fields. Expected ' + keys.length + '.',
        );
      return Object.fromEntries(keys.map((k, j) => [k, row[j]]));
    });
    return { keys, rows, output: JSON.stringify(records, null, 2) };
  }
  const data = parse(input);
  if (
    !Array.isArray(data) ||
    !data.length ||
    data.some((v) => !v || Array.isArray(v) || typeof v !== 'object' || isLosslessNumber(v))
  )
    throw new Error('Expected a non-empty JSON array of objects.');
  const keys = [...new Set(data.flatMap((item) => Object.keys(item)))];
  if (!keys.length) throw new Error('No columns found');
  const rows = data.map((item) => keys.map((k) => (Object.hasOwn(item, k) ? cell(item[k]) : '')));
  const output = Papa.unparse(
    { fields: keys, data: rows },
    {
      delimiter: delimiter || ',',
      header,
      escapeFormulae: protect && /^(?![+-](?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$)[=+\-@\t\r\n]/,
    },
  );
  return { keys, rows, output };
}
