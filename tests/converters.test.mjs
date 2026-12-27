import { test } from 'node:test';
import assert from 'node:assert/strict';
import { convertYaml } from '../src/lib/yaml.ts';
import { convertCsv } from '../src/lib/csv.ts';
import { colorInfo, contrast } from '../src/lib/color.ts';
import { interval, shiftDate } from '../src/lib/dates.ts';
import { timestampText, batchTimes, dateToEpoch } from '../src/lib/timestamp.ts';
import { fitImage, outputName } from '../src/lib/images.ts';

test('YAML and JSON round-trip long integers and number-like strings', () => {
  const json = '{"id":1234567890123456789,"code":"001","enabled":true,"items":[null,0.25,"汉字"]}';
  const yaml = convertYaml(json, false);
  assert.match(yaml, /id: 1234567890123456789/);
  assert.equal(convertYaml(yaml, true).replace(/\s/g, ''), json);
  assert.throws(() => convertYaml('a: 1\na: 2', true));
  assert.throws(() => convertYaml('n: .inf', true));
  assert.throws(() => convertYaml('---\na: 1\n---\na: 2', true));
});

test('CSV supports pasted TSV, quoted newlines, UTF-8 BOM and exact identifiers', () => {
  const csv = '\uFEFFid\tname\r\n001\t"张\r\n三"\r\n1234567890123456789\t"quotes: ""x"""';
  const data = convertCsv(csv, true, '', true, true);
  assert.deepEqual(JSON.parse(data.output), [
    { id: '001', name: '张\r\n三' },
    { id: '1234567890123456789', name: 'quotes: "x"' },
  ]);
  assert.deepEqual(convertCsv('001|02', true, '|', false, true).keys, ['column1', 'column2']);
  assert.throws(() => convertCsv('a,a\nb,c', true, ',', true, true), /unique/);
  assert.throws(() => convertCsv('a,b\n1', true, ',', true, true), /Row 2/);
});

test('CSV exports union of keys, nested values, long integers and protected formulas', () => {
  const data = convertCsv('[{"id":1234567890123456789,"x":"=1+2"},{"y":{"n":1}}]', false, ',', true, true);
  assert.deepEqual(data.keys, ['id', 'x', 'y']);
  assert.equal(data.rows[1][2], '{"n":1}');
  assert.match(data.output, /1234567890123456789,"'=1\+2"/);
  assert.throws(() => convertCsv('[1]', false, ',', true, false));
});

test('color conversions and contrast use transparent foreground and background compositing', () => {
  const black = colorInfo('#000').color,
    white = colorInfo('white').color;
  assert.equal(contrast(black, white), 21);
  assert.equal(contrast(black, black), 1);
  assert.equal(contrast(colorInfo('transparent').color, black), 1);
  assert.equal(contrast(black, colorInfo('transparent').color), 21);
  assert.equal(colorInfo('hsl(120 100% 50% / 0.5)').values.HEX, '#00ff0080');
  assert.equal(colorInfo('not-a-color'), undefined);
});

test('calendar arithmetic handles leap years, month ends, signed offsets and weekend boundaries', () => {
  assert.equal(shiftDate('2024-01-31', '1', 'months'), '2024-02-29');
  assert.equal(shiftDate('2024-02-29', '1', 'years'), '2025-02-28');
  assert.equal(shiftDate('2024-01-01', '-1', 'days'), '2023-12-31');
  assert.equal(interval('2024-03-08', '2024-03-11').weekdays, 1);
  assert.deepEqual(interval('2024-03-11', '2024-03-01'), { days: -10, weeks: 1, remainder: 3, weekdays: 6 });
  assert.throws(() => shiftDate('2023-02-29', '1', 'days'));
});

test('timestamp conversion retains submillisecond precision and signed epochs', () => {
  assert.equal(
    timestampText('1704067200123456789', 'Auto', 'Asia/Shanghai'),
    '2024-01-01 08:00:00.123456789 +08:00',
  );
  assert.equal(timestampText('-1', 'Microseconds', 'UTC'), '1969-12-31 23:59:59.999999 +00:00');
  assert.equal(dateToEpoch('1970-01-01 08:00:00', 'Asia/Shanghai'), 0);
  assert.equal(dateToEpoch('1970-01-01T00:00:00Z', 'Asia/Shanghai'), 0);
  assert.match(batchTimes('0\n\n12abc\n1', 'Auto', 'UTC', false), /\n\nLine 3 .*?\n1970/);
  assert.equal(batchTimes('1970-01-01T00:00:00.123Z', 'Auto', 'UTC', true), '123');
});

test('ambiguous or missing local times require clarification', () => {
  assert.throws(() => dateToEpoch('2024-03-10 02:30:00', 'America/New_York'), /does not exist/);
  assert.throws(() => dateToEpoch('2024-11-03 01:30:00', 'America/New_York'), /twice/);
  assert.equal(
    dateToEpoch('2024-11-03T01:30:00-05:00', 'America/New_York') -
      dateToEpoch('2024-11-03T01:30:00-04:00', 'America/New_York'),
    3600000,
  );
});

test('image dimensions stay positive and never upscale', () => {
  assert.deepEqual(fitImage(1200, 800, 600, 600), { width: 600, height: 400 });
  assert.deepEqual(fitImage(1200, 1, 30, 10), { width: 30, height: 1 });
  assert.deepEqual(fitImage(20, 30, 500, 500), { width: 20, height: 30 });
  assert.equal(outputName('image.v1.PNG', 'image/jpeg'), 'image.v1.jpg');
});

test('YAML keeps precise decimal and exponent literals and rejects circular structures', () => {
  const input = '{"price":0.123456789123456789,"exp":-1e+23}';
  assert.equal(convertYaml(convertYaml(input, false), true).replace(/\s/g, ''), input);
  assert.throws(() => convertYaml('a: &a [*a]', true), /circular/);
});
test('spreadsheet protection preserves plain negative values', () => {
  const { output } = convertCsv('[{"a":-12,"b":-0.75,"c":"-1+2"}]', false, ',', true, true);
  assert.match(output, /-12,-0.75,"'-1\+2"/);
});
test('timestamp output with explicit offset can be pasted back as a date', () => {
  const formatted = timestampText('1704067200123', 'Auto', 'Asia/Shanghai');
  assert.equal(dateToEpoch(formatted, 'UTC'), 1704067200123);
});
