import { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/Button';
import { Textarea, Input } from '@/components/ui/Input';
import { Output, ErrorText, Modes } from '@/components/ui/ToolFields';
import type { queryJson } from '@/lib/query';
import { download } from '@/lib/download';

const example = JSON.stringify(
  [
    { id: 101, name: 'Ana', active: true },
    { id: 102, name: 'Lee', active: false },
  ],
  null,
  2,
);
const formats = ['JSON', 'Lines', 'SQL IN', 'Paths'] as const;
type Response = { result?: ReturnType<typeof queryJson>; error?: string };

export function JsonPath() {
  const [input, setInput] = useState('');
  const [path, setPath] = useState('$[*]');
  const [format, setFormat] = useState<(typeof formats)[number]>('JSON');
  const request = useMemo(() => ({ input, path }), [input, path]);
  const [reply, setReply] = useState<Response & { request: typeof request }>();
  useEffect(() => {
    if (!request.input.trim() || !request.path.trim()) return;
    let worker: Worker | undefined;
    let timeout: number;
    function finish(response: Response) {
      clearTimeout(timeout);
      worker?.terminate();
      setReply({ request, ...response });
    }
    const delay = setTimeout(() => {
      worker = new Worker(new URL('../../workers/query.worker.ts', import.meta.url), { type: 'module' });
      worker.onmessage = (e) => finish(e.data);
      worker.onerror = () => finish({ error: 'Query worker stopped.' });
      timeout = window.setTimeout(
        () => finish({ error: 'Query timed out after 3 seconds. Try a narrower path.' }),
        3000,
      );
      worker.postMessage(request);
    }, 180);
    return () => {
      clearTimeout(timeout);
      clearTimeout(delay);
      worker?.terminate();
    };
  }, [request]);
  const { result, error } = reply?.request === request ? reply : {};
  const value = result
    ? { JSON: result.json, Lines: result.lines, 'SQL IN': result.sql, Paths: result.paths }[format]
    : '';
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold">JSONPath Tester</h1>
      <div className="flex flex-wrap gap-2">
        <Input
          aria-label="JSONPath"
          className="min-w-48 flex-1 font-mono"
          value={path}
          onChange={(e) => setPath(e.target.value)}
          spellCheck={false}
        />
        <Button
          onClick={() => {
            setInput(example);
            setPath('$[*]');
          }}
        >
          Example
        </Button>
        <Button
          disabled={!value}
          onClick={() => download(new Blob([value]), format === 'JSON' ? 'matches.json' : 'matches.txt')}
        >
          Download
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
        Try{' '}
        {['$', '$[*].id', '$..name', '$[?@.active == true]'].map((q) => (
          <Button key={q} className="px-2 py-1 font-mono text-xs" onClick={() => setPath(q)}>
            {q}
          </Button>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-3">
          <label className="block text-sm font-medium">
            JSON input
            <Textarea
              className="mt-2 font-mono"
              rows={13}
              value={input}
              spellCheck={false}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Paste JSON here"
            />
          </label>
          <ErrorText message={error} />
          <p className="text-xs text-slate-500">
            Numeric filters use JavaScript precision. Matched values retain the original digits.
          </p>
        </div>
        <div className="min-w-0 space-y-3">
          <Output title={result ? result.count + ' matches' : 'Matches'} value={value} rows={13} />
          <Modes names={formats} value={format} onChange={setFormat} />
        </div>
      </div>
      {result && result.count > 0 && (
        <section className="space-y-2">
          <h2 className="text-sm font-semibold">
            Table · {result.rowCount} rows{' '}
            <span className="font-normal text-slate-500">· up to 100 rows and 24 fields</span>
          </h2>
          <div className="max-h-96 overflow-auto rounded-lg border bg-white">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-slate-100">
                <tr>
                  {['Path', ...result.keys].map((k, i) => (
                    <th key={i} className="px-3 py-2">
                      {k}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {result.table.map((row, i) => (
                  <tr key={i} className="border-t">
                    {row.map((v, j) => (
                      <td
                        key={j}
                        className="min-w-24 max-w-96 px-3 py-2 font-mono break-all whitespace-pre-wrap"
                      >
                        {v}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
