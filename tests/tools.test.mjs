import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { toolData } from '../src/data/toolData.ts';
import { previewCron } from '../src/lib/cron.ts';
import { formatJson, unescapeJson } from '../src/lib/json.ts';
import { diffJson } from '../src/lib/jsonDiff.ts';
import { inspectJwt } from '../src/lib/jwt.ts';
import { defaults, transformLines } from '../src/lib/lines.ts';
import { readInteger } from '../src/lib/radix.ts';

test('tool slugs are unique and have client routes, SSR routes, docs and Chinese search aliases', () => {
  const paths = new Set();
  const contents = ['src/App.tsx', 'src/ssr.tsx', 'README.md'].map((path) => readFileSync(path, 'utf8'));
  for (const tool of toolData.flatMap((group) => group.Data)) {
    assert(!paths.has(tool.Path));
    paths.add(tool.Path);
    assert(
      tool.Keywords.some((word) => /\p{Script=Han}/u.test(word)),
      tool.Name,
    );
    for (const routeFile of contents.slice(0, 2))
      assert(routeFile.includes('path="' + tool.Path.slice(1) + '"'), tool.Path);
    assert(contents[2].includes(tool.Path), tool.Path);
  }
});

test('JWT reads UTF-8 and preserves large IDs without treating the signature as trusted', () => {
  const base64 = (s) => Buffer.from(s).toString('base64url');
  const jwt = inspectJwt(
    'Bearer ' +
      base64('{"alg":"none"}') +
      '.' +
      base64('{"name":"汉字","exp":100,"sub":1234567890123456789}') +
      '.',
  );
  assert.equal(jwt.times[0].date.getTime(), 100000);
  assert.match(jwt.payload, /汉字/);
  assert.match(jwt.payload, /1234567890123456789/);
  assert.equal(jwt.signature, '');
  assert.throws(() => inspectJwt('bad.input'));
  assert.throws(() => inspectJwt('e30.W10.'));
});

test('integer conversion handles signs, prefixes and values larger than Number.MAX_SAFE_INTEGER', () => {
  assert.equal(readInteger('0xFFFFFFFFFFFFFFFF', 16), 2n ** 64n - 1n);
  assert.equal(readInteger('-0b11', 2), -3n);
  assert.equal(readInteger('0o77', 8), 63n);
  assert.equal(readInteger('Z', 36), 35n);
  for (const value of ['102', '0b', '+', '1.0']) assert.throws(() => readInteger(value, 2));
});

test('line cleanup preserves order and string identifiers and quotes SQL literals', () => {
  const input = " O'Brien\r\n\r\n001\nO'Brien";
  assert.deepEqual(transformLines(input, { ...defaults, format: 'SQL IN' }), {
    value: "('O''Brien', '001')",
    count: 2,
  });
  assert.deepEqual(JSON.parse(transformLines(input, { ...defaults, format: 'JSON array' }).value), [
    "O'Brien",
    '001',
  ]);
  assert.equal(
    transformLines('3|2|2|11', { ...defaults, split: '|', order: 'Numeric', format: 'Join', delimiter: ',' })
      .value,
    '2,3,11',
  );
});

test('formatter retains primitives, escapes and exact numeric literals', () => {
  for (const value of ['false', '0', 'null', '""', '{"id":1234567890123456789,"n":1.234567890123456789}']) {
    assert.equal(formatJson(value).compact, value);
    assert.equal(unescapeJson(JSON.stringify(value)), value);
  }
  assert.equal(unescapeJson('{\\"id\\":1}'), '{"id":1}');
  assert.throws(() => formatJson('{"a":}'));
  assert.throws(() => unescapeJson('{"a":1}'));
});

test('JSON diff tracks keys with punctuation, missing values and exact numbers', () => {
  assert.deepEqual(diffJson('{"b":2,"a":1.0}', '{"a":1,"b":2}', '', false), []);
  const changes = diffJson(
    '{"a.b":[null],"x":1234567890123456789}',
    '{"a.b":[],"x":1234567890123456788,"constructor":false}',
    '',
    false,
  );
  assert.deepEqual(
    changes.map((c) => [c.path, c.kind]),
    [
      ['$["a.b"][0]', 'Removed'],
      ['$.x', 'Changed'],
      ['$.constructor', 'Added'],
    ],
  );
  assert.equal(changes[1].before, '1234567890123456789');
  assert.throws(() => diffJson('{}', '[', '', false), /Updated/);
});

test('unordered arrays preserve duplicate counts while ignoring selected nested keys', () => {
  assert.deepEqual(diffJson('[1,{"t":0,"a":[5,6]}]', '[{"a":[6,5],"t":1},1.0]', 't', true), []);
  assert.equal(diffJson('[1,1,2]', '[1,2,2]', '', true).length, 1);
});

test('cron supports five or six fields, time zones and either day condition', () => {
  assert.equal(previewCron('*/5 * * * *', 'Asia/Shanghai', 1, 0).runs[0], '1970-01-01 08:05:00');
  assert.equal(previewCron('*/15 * * * * *', 'UTC', 1, 0).runs[0], '1970-01-01 00:00:15');
  const dual = previewCron('0 0 1 * 1', 'UTC', 5, 0);
  assert.match(dual.description, / OR /);
  assert.equal(dual.runs[0], '1970-01-05 00:00:00');
  assert.equal(dual.runs[4], '1970-02-01 00:00:00');
  assert.throws(() => previewCron('0 0', 'UTC', 1, 0));
  assert.throws(() => previewCron('0 0 * * *', 'Unknown/Zone', 1, 0));
});

test('category links have unique, stable URL slugs and match the documented tool groups', () => {
  const docs = readFileSync('README.md', 'utf8');
  const slugs = new Set();
  for (const group of toolData) {
    assert.match(group.Slug, /^[a-z][a-z0-9-]*$/);
    assert(!slugs.has(group.Slug), group.Name);
    slugs.add(group.Slug);
    assert(group.Data.length, group.Name);
    for (const tool of group.Data) {
      assert(docs.includes(`| ${group.Name} | ${tool.Name} | \`${tool.Path}\` | ${tool.Description} |`), tool.Path);
    }
  }
});
