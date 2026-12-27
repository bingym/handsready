import { useEffect, useState, Fragment } from 'react';
import { Input, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ErrorText, Output } from '@/components/ui/ToolFields';
import type { MatchResult } from '@/workers/regex.worker';

const examples = {
  Numbers: String.raw`\d+`,
  Email: String.raw`[\w.+-]+@[\w.-]+\.\w+`,
  Date: String.raw`(?<year>\d{4})-(?<month>\d{2})-(?<day>\d{2})`,
};
const flags = { g: 'Global', i: 'Ignore case', m: 'Multiline', s: 'Dot matches newline', u: 'Unicode' };

export function RegexTester() {
  const [pattern, setPattern] = useState('');
  const [source, setSource] = useState('');
  const [active, setActive] = useState('g');
  const [replacement, setReplacement] = useState('');
  const key = JSON.stringify([pattern, source, active, replacement]);
  const [response, setResponse] = useState<{ key: string; data: MatchResult | { error: string } }>();
  useEffect(() => {
    if (!pattern) return;
    let worker: Worker | undefined;
    let timeout: number;
    function finish(data: MatchResult | { error: string }) {
      clearTimeout(timeout);
      worker?.terminate();
      setResponse({ key, data });
    }
    const delay = setTimeout(() => {
      worker = new Worker(new URL('../../workers/regex.worker.ts', import.meta.url), { type: 'module' });
      worker.onmessage = (e) => finish(e.data);
      worker.onerror = () => finish({ error: 'Could not run the expression.' });
      timeout = window.setTimeout(
        () => finish({ error: 'Stopped after 1.5 seconds. Try a simpler pattern.' }),
        1500,
      );
      worker.postMessage({ pattern, source, flags: active, replacement });
    }, 180);
    return () => {
      clearTimeout(delay);
      clearTimeout(timeout);
      worker?.terminate();
    };
  }, [pattern, source, active, replacement, key]);
  const result = response?.key === key ? response.data : undefined;
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold">Regex Tester</h1>
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-sm text-slate-600">Try a pattern</span>
        {Object.entries(examples).map(([label, value]) => (
          <Button key={label} onClick={() => setPattern(value)}>
            {label}
          </Button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Input
          aria-label="Pattern"
          spellCheck={false}
          placeholder="JavaScript pattern without / delimiters"
          className="min-w-48 flex-1 font-mono"
          value={pattern}
          onChange={(e) => setPattern(e.target.value)}
        />
        <div className="flex gap-1">
          {Object.entries(flags).map(([flag, name]) => (
            <Button
              key={flag}
              title={name}
              aria-label={name}
              className="size-10 p-0 font-mono"
              aria-pressed={active.includes(flag)}
              variant={active.includes(flag) ? 'primary' : 'outline'}
              onClick={() => setActive(active.includes(flag) ? active.replace(flag, '') : active + flag)}
            >
              {flag}
            </Button>
          ))}
        </div>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <label className="space-y-2 text-sm font-medium">
          Test text
          <Textarea
            rows={9}
            className="mt-2 font-mono"
            value={source}
            onChange={(e) => setSource(e.target.value)}
            placeholder="Paste sample text"
          />
        </label>
        <div className="min-w-0 space-y-2 text-sm">
          <h2 className="font-medium" role="status">
            {!pattern
              ? 'Matches'
              : !result
                ? 'Testing…'
                : 'matches' in result
                  ? result.matches.length + ' matches'
                  : 'Pattern error'}
          </h2>
          {result && 'error' in result ? (
            <ErrorText message={result.error} />
          ) : (
            <pre className="max-h-64 min-h-48 overflow-auto rounded-md border bg-white p-3 text-sm break-all whitespace-pre-wrap">
              {result?.matches.map((m, i, all) => {
                const prev = all[i - 1];
                return (
                  <Fragment key={i}>
                    {source.slice(prev ? prev.start + prev.text.length : 0, m.start)}
                    <mark className="bg-amber-200">{m.text || '│'}</mark>
                  </Fragment>
                );
              })}
              {result &&
                source.slice((result.matches.at(-1)?.start ?? 0) + (result.matches.at(-1)?.text.length ?? 0))}
            </pre>
          )}
        </div>
      </div>
      <label className="block text-sm font-medium">
        Replacement
        <Input
          className="mt-2 font-mono"
          value={replacement}
          onChange={(e) => setReplacement(e.target.value)}
          placeholder="Use $1 or $<name> for captures. Leave empty to remove matches."
        />
      </label>
      {result && 'matches' in result && (
        <>
          <div className="grid gap-5 lg:grid-cols-2">
            <Output title="Extracted matches" value={result.matches.map((m) => m.text).join('\n')} />
            <Output title="Replacement preview" value={result.replacement} />
          </div>
          {result.matches[0]?.captures.length > 0 && (
            <Output
              title="Capture groups"
              value={result.matches
                .map(({ start, captures, groups }) => JSON.stringify({ start, captures, groups }))
                .join('\n')}
            />
          )}
        </>
      )}
    </div>
  );
}
