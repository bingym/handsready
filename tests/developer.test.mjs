import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateTypes } from '../src/lib/typeGenerator.ts';
import { queryJson } from '../src/lib/query.ts';
import { curlCode, parseCurl } from '../src/lib/curl.ts';
import { defaultFilter, levelOf, lineDetails, logFilter, readLines } from '../src/lib/logs.ts';
import { maskData, rules } from '../src/lib/mask.ts';
import { decodeSnowflake, presets } from '../src/lib/snowflake.ts';
import { matchesTool, allTools, toolsFor } from '../src/lib/toolNavigation.ts';

test('sample lists merge optional, nullable and mixed types with nested definitions', () => {
  const sample = '[{"id":1,"a-b":{"name":"One"},"tag":null},{"id":"2","tag":"sample"}]';
  const ts = generateTypes(sample, 'TypeScript', 'Result');
  assert.match(ts, /Result = Array<ResultItem>/);
  assert.match(ts, /id: number \| string/);
  assert.match(ts, /"a-b"\?: AB/);
  assert.match(ts, /tag: string \| null/);
  assert.match(generateTypes(sample, 'Go', 'Result'), /AB \*AB .*json:"a-b,omitempty"/);
  assert.match(generateTypes(sample, 'Java', 'Result'), /JsonProperty\("a-b"\)/);
  assert.throws(() => generateTypes(sample, 'TypeScript', 'wrong-name'));
});
test('generated records avoid identifier collisions, reserved words and integer overflow', () => {
  const sample = '{"my-id":1,"my id":2,"class":"ok","huge":18446744073709551615}';
  const java = generateTypes(sample, 'Java', 'Data');
  assert.match(java, /Long myId2/);
  assert.match(java, /String class2/);
  assert.match(java, /java.math.BigInteger huge/);
  const go = generateTypes(sample, 'Go', 'Data');
  assert.match(go, /MyId2 int64/);
  assert.match(go, /Huge json.Number/);
  assert.match(go, /import "encoding\/json"/);
});
test('JSONPath filters, paths, strings, exact large integers and empty matches', () => {
  const sample = '{"items":[{"id":1234567890123456789,"score":7},{"id":"O\\u0027Brien","score":2}]}';
  const ids = queryJson(sample, '$.items[?@.score >= 7].id');
  assert.equal(ids.lines, '1234567890123456789');
  assert.equal(ids.paths, '$["items"][0]["id"]');
  assert.equal(queryJson(sample, '$..id').sql, "('1234567890123456789', 'O''Brien')");
  assert.equal(queryJson(sample, '$.missing').count, 0);
  assert.equal(queryJson(sample, '$.items').table.length, 2);
  assert.deepEqual(queryJson(sample, '$.items[*]').keys, ['id', 'score']);
  assert.throws(() => queryJson(sample, '$['));
});

test('cURL handles literal multiline arguments and masks secrets across targets', () => {
  const command =
    "curl 'https://example.com/path?x=1&y=2' \\\n -XPUT -H 'Authorization: Bearer example-value' --json '{\"name\":\"中文\"}'";
  const result = parseCurl(command, false);
  assert.equal(result.headers.authorization, 'Bearer example-value');
  assert.equal(result.headers['content-type'], 'application/json');
  assert.equal(result.method, 'PUT');
  assert.equal(result.body, '{"name":"中文"}');
  for (const target of ['Fetch', 'Axios', 'Python', 'Go', 'Java']) {
    const code = curlCode(command, target, true);
    assert(!code.includes('example-value'));
    assert(code.includes('<REDACTED>'));
    assert(code.includes('中文'));
  }
  assert.equal(parseCurl("curl -d 'a=1' -d 'b=2' https://example.com", true).body, 'a=1&b=2');
});
test('unsupported shell or filesystem expressions fail without execution', () => {
  for (const s of [
    'curl file:///tmp/example',
    "curl 'https://example.com",
    'curl https://example.com --data @example.txt',
    'curl https://example.com --unknown value',
    'curl https://example.com | cat',
    'curl https://example.com/$VARIABLE',
  ]) {
    assert.throws(() => parseCurl(s, true));
  }
  assert.throws(() => curlCode('curl https://example.com -X GET -d body', 'Fetch', true));
});
test('log lines keep multibyte text, line order, empty lines and an unterminated final row', async () => {
  const source = 'A'.repeat(65535) + '汉字\r\n\nline 3';
  const rows = [];
  await readLines(new Blob([source]), (line) => rows.push(line));
  assert.equal(rows[0].slice(-2), '汉字');
  assert.deepEqual(rows.slice(1), ['', 'line 3']);
});
test('log filters use inclusive minutes, common aliases and trace context', () => {
  const row = '2026-02-01 10:15:59 [WARN] trace_id=abc-42 {"reason":"retry"}';
  const filter = logFilter({
    ...defaultFilter,
    from: '2026-02-01T10:15',
    to: '2026-02-01T10:15',
    regex: true,
    search: 'ABC-\\d+',
    level: 'WARN',
  });
  assert(filter(row));
  assert(!filter(row.replace('10:15', '10:16')));
  assert(!filter(row.replace('WARN', 'INFO')));
  assert.equal(levelOf('fatal: cannot load'), 'ERROR');
  assert.equal(lineDetails(row).trace, 'abc-42');
  assert.equal(JSON.parse(lineDetails(row).json).reason, 'retry');
  assert.throws(() => logFilter({ ...defaultFilter, regex: true, search: '[' }));
});
const options = { mode: 'JSON', enabled: Object.keys(rules), fields: 'officeAddress', pattern: 'Order-\\d+' };
test('masking replaces nested credentials and selected keys, leaving other fields intact', () => {
  const sample =
    '{"access_token":"secret","nested":[{"office_address":"Main St","user":"Order-123"}],"status":200,"ok":true}';
  const result = maskData(sample, options);
  assert.equal(result.count, 3);
  assert.deepEqual(JSON.parse(result.output), {
    access_token: '[REDACTED]',
    nested: [{ office_address: '[REDACTED]', user: '[REDACTED]' }],
    status: 200,
    ok: true,
  });
  assert.throws(() => maskData('invalid', options));
  assert.throws(() => maskData(sample, { ...options, pattern: '[' }));
});
test('text masking handles several fields and respects disabled rules', () => {
  const input =
    'password="demo secret" office_address=Demo alice@example.org 192.0.2.1\nCookie: session=private; other=private';
  const result = maskData(input, { ...options, mode: 'Text' });
  assert.equal(result.count, 5);
  assert(!/demo|private|alice|192/i.test(result.output));
  assert.equal(maskData(input, { ...options, mode: 'Text', fields: '', enabled: [] }).output, input);
});
test('Snowflakes retain exact 64-bit values, support omitted fields and enforce layout width', () => {
  const id = (1234567890123n << 22n) | (9n << 17n) | (12n << 12n) | 999n;
  const parts = decodeSnowflake(String(id), presets.Twitter);
  assert.equal(parts.ms, String(1234567890123 + 1288834974657));
  assert.deepEqual(
    parts.parts.map((p) => p.number),
    ['1234567890123', '9', '12', '999'],
  );
  assert.equal(decodeSnowflake('0', presets.Discord).utc, '2015-01-01T00:00:00.000Z');
  assert.equal(decodeSnowflake('18446744073709551615', presets.Discord).binary, '1'.repeat(64));
  assert.equal(
    decodeSnowflake('42', { epoch: '0', time: '8', sequence: '0', region: '0', worker: '0' }).ms,
    '42',
  );
  assert.throws(() => decodeSnowflake('18446744073709551615', presets.Twitter));
  assert.throws(() => decodeSnowflake('1.2', presets.Discord));
  assert.throws(() => decodeSnowflake('123', { ...presets.Discord, region: '10' }));
});
test('index and keyboard navigation share bilingual aliases and ignore invalid tool paths', () => {
  assert.equal(allTools.filter(matchesTool('日志 正则'))[0].Path, '/tool/log-viewer');
  assert.equal(allTools.filter(matchesTool('雪花'))[0].Path, '/tool/snowflake');
  assert.deepEqual(
    toolsFor(['/missing', '/tool/json-path']).map((t) => t.Name),
    ['JSONPath Tester'],
  );
});

test('plain names and cookie lists are redacted without exposing the rest of the name', () => {
  const result = maskData('name: Jane Doe status=ok\nINFO Cookie: first=one; second=two', {
    ...options,
    mode: 'Text',
  });
  assert.equal(result.output, 'name: [REDACTED] status=ok\nINFO Cookie: [REDACTED]');
});
test('explicit level fields override incidental severity words in messages', () => {
  assert.equal(levelOf('{"msg":"error count 0","level":"info"}'), 'INFO');
});

test('category searches work in both languages and combine with individual tool aliases', () => {
  const paths = (query) => allTools.filter(matchesTool(query)).map((tool) => tool.Path);
  assert.deepEqual(paths('接口 bearer'), ['/tool/jwt-decoder']);
  assert.deepEqual(paths('date cron'), ['/tool/cron-parser']);
  assert.deepEqual(paths('数字 雪花'), ['/tool/snowflake']);
  assert.deepEqual(paths('图片 WCAG'), ['/tool/color-converter']);
  assert.deepEqual(paths('图片 crontab'), []);
});
