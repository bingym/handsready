import { useState, useRef, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { CopyButton, ErrorText } from '@/components/ui/ToolFields';
import { FileDrop } from '@/components/ui/FileDrop';
import { download } from '@/lib/download';
import { levels, defaultFilter, lineDetails, pageSize, type LogPage } from '@/lib/logs';

const example =
  '2026-01-10 09:30:00 INFO  traceId=abc-42 Request started\n2026-01-10 09:30:01 WARN  Retrying\n2026-01-10 09:30:02 ERROR traceId=abc-42 {"status":503,"reason":"timeout"}';
const colors = {
  ERROR: 'text-red-700',
  WARN: 'text-amber-700',
  INFO: 'text-blue-700',
  DEBUG: 'text-violet-700',
  TRACE: 'text-teal-700',
  OTHER: 'text-slate-500',
};

function LogRow({ row, search }: { row: LogPage['rows'][number]; search: (s: string) => void }) {
  const [open, setOpen] = useState(false);
  const details = open ? lineDetails(row.text) : undefined;
  return (
    <li>
      <button
        className="flex w-full items-start gap-3 px-3 py-2 text-left font-mono text-xs hover:bg-slate-50"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span className="w-10 shrink-0 text-right text-slate-400">{row.number}</span>
        <span className={'w-10 shrink-0 font-semibold ' + colors[row.level]}>{row.level}</span>
        <span className="min-w-0 flex-1 break-all whitespace-pre-wrap">{row.text || ' '}</span>
      </button>
      {open && (
        <div className="space-y-2 bg-slate-50 p-4 text-sm">
          <div className="flex flex-wrap items-center gap-3">
            <CopyButton label="Copy line" value={row.text} />
            {details?.trace && (
              <Button className="break-all" onClick={() => search(details.trace!)}>
                Filter by {details.trace}
              </Button>
            )}
          </div>
          {details?.json && (
            <pre className="max-h-72 overflow-auto rounded border bg-white p-3 text-xs">{details.json}</pre>
          )}
          <p className="font-medium">Nearby lines</p>
          <pre className="max-h-52 overflow-auto text-xs">{row.context}</pre>
        </div>
      )}
    </li>
  );
}

export function LogViewer() {
  const [file, setFile] = useState<File>();
  const [text, setText] = useState('');
  const [filter, setFilter] = useState(defaultFilter);
  const worker = useRef<Worker | null>(null);
  const request = useMemo(() => ({ file, text, filter }), [file, text, filter]);
  const [reply, setReply] = useState<{ request: typeof request; result?: LogPage; error?: string }>();
  useEffect(() => {
    if (!request.file && !request.text) return;
    let timeout: number;
    let job: Worker | undefined;
    function fail(error: string) {
      clearTimeout(timeout);
      job?.terminate();
      setReply({ request, error });
    }
    const delay = setTimeout(() => {
      job = new Worker(new URL('../../workers/log.worker.ts', import.meta.url), { type: 'module' });
      worker.current = job;
      job.onerror = () => fail('Log worker failed. Try a smaller file.');
      job.onmessage = ({ data }) => {
        clearTimeout(timeout);
        if (data.error) fail(data.error);
        else if (data.blob) download(data.blob, 'filtered.log');
        else setReply({ request, result: data });
      };
      timeout = window.setTimeout(
        () => fail('Stopped a long scan. Try a simpler filter or smaller file.'),
        request.filter.regex ? 5000 : 30000,
      );
      job.postMessage({ source: request.file ?? new Blob([request.text]), filter: request.filter });
    }, 250);
    return () => {
      clearTimeout(delay);
      clearTimeout(timeout);
      job?.terminate();
      worker.current = null;
    };
  }, [request]);
  const { result, error } = reply?.request === request ? reply : {};
  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="grid gap-4 lg:grid-cols-2">
        <FileDrop onFile={setFile} hint="Drop a local UTF-8 log, text or JSON Lines file" />
        <div className="min-w-0 space-y-2">
          <div className="flex items-center justify-between gap-2 text-sm">
            <span className="min-w-0 truncate">{file ? file.name : 'Paste logs'}</span>
            <div className="flex gap-2">
              <Button
                onClick={() => {
                  setFile(undefined);
                  setText(example);
                  setFilter(defaultFilter);
                }}
              >
                Example
              </Button>
              <Button
                onClick={() => {
                  setFile(undefined);
                  setText('');
                  setFilter(defaultFilter);
                }}
              >
                Clear
              </Button>
            </div>
          </div>
          {file ? (
            <p className="break-all rounded-lg border bg-white p-5 text-sm">
              {file.name} · {(file.size / 1024).toFixed(1)} KB
            </p>
          ) : (
            <Textarea
              aria-label="Paste logs"
              rows={6}
              className="font-mono text-xs"
              spellCheck={false}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="One log entry per line"
            />
          )}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <Input
          aria-label="Filter lines"
          className="basis-full sm:min-w-48 sm:flex-1"
          placeholder="Keyword or trace ID"
          value={filter.search}
          onChange={(e) => setFilter({ ...filter, search: e.target.value })}
        />
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={filter.regex}
            onChange={(e) => setFilter({ ...filter, regex: e.target.checked })}
          />{' '}
          Regex
        </label>
        <select
          aria-label="Level"
          className="h-10 rounded-md border bg-white px-2"
          value={filter.level}
          onChange={(e) => setFilter({ ...filter, level: e.target.value })}
        >
          <option value="All">All levels</option>
          {levels.map((level) => (
            <option key={level}>{level}</option>
          ))}
        </select>
        {(['from', 'to'] as const).map((key) => (
          <label className="flex items-center gap-2 capitalize" key={key}>
            {key}
            <Input
              type="datetime-local"
              className="w-auto"
              value={filter[key]}
              onChange={(e) => setFilter({ ...filter, [key]: e.target.value })}
            />
          </label>
        ))}
        <Button onClick={() => setFilter(defaultFilter)}>Reset</Button>
      </div>
      <p className="text-xs text-slate-500">
        Filters use timestamps as printed (YYYY-MM-DD HH:mm). Open a row for JSON, trace IDs and nearby lines.
      </p>
      <ErrorText message={error} />
      {(file || text) && !result && !error && <p role="status">Scanning…</p>}
      {result && (
        <>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <strong className="mr-auto">
              {result.count} of {result.total} lines
            </strong>
            <Button disabled={!result.count} onClick={() => worker.current?.postMessage({ download: true })}>
              Export matches
            </Button>
            <Button
              disabled={!result.page}
              onClick={() => worker.current?.postMessage({ page: result.page - 1 })}
            >
              Previous
            </Button>
            {result.page + 1} / {Math.max(1, Math.ceil(result.count / pageSize))}
            <Button
              disabled={(result.page + 1) * pageSize >= result.count}
              onClick={() => worker.current?.postMessage({ page: result.page + 1 })}
            >
              Next
            </Button>
          </div>
          <ul className="divide-y rounded-lg border bg-white">
            {result.rows.map((row) => (
              <LogRow
                row={row}
                key={row.number}
                search={(search) => setFilter({ ...filter, level: 'All', regex: false, search })}
              />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
