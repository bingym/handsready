import { useState, useMemo } from 'react';
import { Input, Textarea } from '@/components/ui/Input';
import { CopyButton, ErrorText } from '@/components/ui/ToolFields';
import { diffJson } from '@/lib/jsonDiff';

const colors = { Added: 'text-green-700', Removed: 'text-red-700', Changed: 'text-amber-700' };
export function JsonDiff() {
  const [left, setLeft] = useState('');
  const [right, setRight] = useState('');
  const [ignore, setIgnore] = useState('');
  const [unordered, setUnordered] = useState(false);
  const result = useMemo(() => {
    if (!left.trim() || !right.trim()) return {};
    try {
      return { changes: diffJson(left, right, ignore, unordered) };
    } catch (error) {
      return { error: error instanceof Error ? error.message : 'Invalid JSON' };
    }
  }, [left, right, ignore, unordered]);
  const { changes, error } = result;
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold">JSON Diff</h1>
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            className="size-4 accent-slate-900"
            checked={unordered}
            onChange={(e) => setUnordered(e.target.checked)}
          />
          Ignore array order
        </label>
        <label className="flex flex-wrap items-center gap-2">
          Ignore keys at any depth
          <Input
            className="w-64"
            placeholder="timestamp, requestId"
            value={ignore}
            onChange={(e) => setIgnore(e.target.value)}
          />
        </label>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <label className="text-sm font-medium">
          Original
          <Textarea
            className="mt-2 font-mono"
            rows={12}
            value={left}
            onChange={(e) => setLeft(e.target.value)}
            placeholder="Paste original JSON"
          />
        </label>
        <label className="text-sm font-medium">
          Updated
          <Textarea
            className="mt-2 font-mono"
            rows={12}
            value={right}
            onChange={(e) => setRight(e.target.value)}
            placeholder="Paste updated JSON"
          />
        </label>
      </div>
      <ErrorText message={error} />
      {changes && (
        <div className="divide-y rounded-lg border bg-white px-4 text-sm">
          <div className="flex items-center justify-between gap-2 py-3 font-medium" role="status">
            {changes.length ? changes.length + ' differences' : 'JSON values match'}
            {changes.length > 0 && (
              <CopyButton label="Copy report" value={JSON.stringify(changes, null, 2)} />
            )}
          </div>
          {changes.slice(0, 500).map((change) => (
            <div key={change.path} className="grid gap-3 py-3 break-all lg:grid-cols-3">
              <span>
                <strong className={colors[change.kind]}>{change.kind}</strong> <code>{change.path}</code>
              </span>
              <code className="text-red-800">{change.before !== undefined ? '− ' + change.before : ''}</code>
              <code className="text-green-800">{change.after !== undefined ? '+ ' + change.after : ''}</code>
            </div>
          ))}
          {changes.length > 500 && (
            <p className="py-3">Showing the first 500 differences. Copy the report for the full list.</p>
          )}
        </div>
      )}
    </div>
  );
}
