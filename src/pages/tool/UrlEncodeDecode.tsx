import { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { CopyButton, ErrorText, Modes, Output } from '@/components/ui/ToolFields';

type Mode = 'Encode' | 'Decode' | 'Parse URL';

export function UrlEncodeDecode() {
  const [mode, setMode] = useState<Mode>('Encode');
  const [input, setInput] = useState('');
  const output = useMemo(() => {
    try {
      return mode === 'Encode' ? encodeURIComponent(input) : decodeURIComponent(input);
    } catch {
      return null;
    }
  }, [mode, input]);
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold">URL Encode/Decode</h1>
      <Modes<Mode>
        names={['Encode', 'Decode', 'Parse URL']}
        value={mode}
        onChange={(next) => {
          if (next !== mode && mode !== 'Parse URL' && next !== 'Parse URL' && output) setInput(output);
          setMode(next);
        }}
      />
      {mode === 'Parse URL' ? (
        <UrlEditor input={input} onChange={setInput} />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          <label className="space-y-2 text-sm font-medium">
            <span className="flex h-7 items-center">
              {mode === 'Encode' ? 'Input text' : 'URL encoded string'}
            </span>
            <Textarea
              rows={20}
              className="font-mono"
              value={input}
              placeholder={'Enter text to ' + mode.toLowerCase()}
              onChange={(e) => setInput(e.target.value)}
            />
            {output === null && <ErrorText message="Invalid input. Check the encoding and try again." />}
          </label>
          <Output
            title={mode === 'Encode' ? 'URL encoded string' : 'Decoded text'}
            rows={20}
            value={output ?? ''}
          />
        </div>
      )}
    </div>
  );
}

function UrlEditor({ input, onChange }: { input: string; onChange: (s: string) => void }) {
  const url = useMemo(() => {
    try {
      return new URL(input);
    } catch {
      return null;
    }
  }, [input]);
  const rows = url ? Array.from(url.searchParams) : [];
  function update(pairs: string[][]) {
    if (!url) return;
    const edited = new URL(url.href);
    edited.search = new URLSearchParams(pairs).toString();
    onChange(edited.href);
  }
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-sm font-medium">
        URL
        <CopyButton value={input} />
      </div>
      <Textarea
        aria-label="URL"
        rows={3}
        className="font-mono"
        spellCheck={false}
        value={input}
        onChange={(e) => onChange(e.target.value)}
        placeholder="https://example.com/users?name=Jane&tag=one&tag=two"
      />
      {input && !url && (
        <ErrorText message="Enter an absolute URL including the scheme, such as https://example.com" />
      )}
      {url && (
        <>
          <dl className="grid grid-cols-2 gap-4 rounded-lg border bg-white p-4 sm:grid-cols-5">
            {Object.entries({
              Protocol: url.protocol.slice(0, -1),
              Hostname: url.hostname,
              Port: url.port,
              Path: url.pathname,
              Fragment: url.hash,
            }).map(([key, value]) => (
              <div key={key}>
                <dt className="text-xs text-slate-500">{key}</dt>
                <dd className="mt-1 font-mono text-sm break-all">{value || '—'}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="mr-auto font-semibold">Query parameters</h2>
            <Button
              disabled={!rows.some(([key]) => /^utm_/i.test(key))}
              onClick={() => update(rows.filter(([key]) => !/^utm_/i.test(key)))}
            >
              Remove UTM
            </Button>
            <Button variant="primary" onClick={() => update([...rows, ['', '']])}>
              <Plus className="mr-1 inline size-4" />
              Add parameter
            </Button>
          </div>
          <p className="text-sm text-slate-500">
            Edit decoded keys and values below. Changes rebuild the query in the URL above.
          </p>
          {rows.map(([key, value], i) => (
            <div key={i} className="grid grid-cols-[1fr_2fr_auto] items-center gap-2">
              <Input
                aria-label={'Key ' + (i + 1)}
                placeholder="Key"
                value={key}
                onChange={(e) => update(rows.map((row, j) => (j === i ? [e.target.value, value] : row)))}
              />
              <Input
                aria-label={'Value ' + (i + 1)}
                placeholder="Value"
                value={value}
                onChange={(e) => update(rows.map((row, j) => (j === i ? [key, e.target.value] : row)))}
              />
              <Button
                aria-label={'Delete parameter ' + (i + 1)}
                onClick={() => update(rows.filter((_, j) => i !== j))}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
