import { useState, useMemo } from 'react';
import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Input';
import { CopyButton, ErrorText } from '@/components/ui/ToolFields';
import { JsonViewer } from '@/components/JsonViewer';
import { toast } from '@/lib/toast';
import { formatJson, unescapeJson } from '@/lib/json';

export function JSONFormat() {
  const [input, setInput] = useState('');
  const [collapsed, setCollapsed] = useState(false);
  const [dark, setDark] = useState(false);
  const result = useMemo(() => {
    if (!input.trim()) return {};
    try {
      return { data: formatJson(input) };
    } catch (error) {
      return { error: error instanceof Error ? error.message : 'Invalid JSON' };
    }
  }, [input]);
  const { data, error } = result;
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold">JSON Formatter</h1>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-sm font-medium">
            <label htmlFor="json" className="mr-auto">
              JSON Input
            </label>
            <Button disabled={!input} onClick={() => setInput(JSON.stringify(input))}>
              Escape
            </Button>
            <Button
              disabled={!input}
              onClick={() => {
                try {
                  setInput(unescapeJson(input));
                } catch {
                  toast.error('Enter a quoted or escaped JSON string');
                }
              }}
            >
              Unescape
            </Button>
          </div>
          <Textarea
            id="json"
            rows={20}
            className="font-mono sm:min-h-[500px]"
            placeholder="Paste your JSON here..."
            value={input}
            spellCheck={false}
            onChange={(e) => setInput(e.target.value)}
          />
          <ErrorText message={error} />
        </div>
        <div className="min-w-0 space-y-2">
          <div className="flex min-h-10 flex-wrap items-center gap-2 text-sm font-medium">
            <span className="mr-auto">JSON Viewer</span>
            {data?.tree && (
              <Button onClick={() => setCollapsed(!collapsed)}>{collapsed ? 'Expand' : 'Collapse'}</Button>
            )}
            <Button aria-label="Toggle dark theme" onClick={() => setDark(!dark)}>
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </Button>
          </div>
          {data?.tree ? (
            <JsonViewer data={data.tree} collapsed={collapsed} theme={dark ? 'dark' : 'light'} />
          ) : (
            <Textarea
              aria-label="Formatted JSON"
              readOnly
              rows={20}
              className={'font-mono sm:min-h-[500px] ' + (dark ? 'bg-slate-900 text-white' : '')}
              value={data?.pretty ?? ''}
              placeholder="Formatted JSON will appear here"
            />
          )}
          {data && (
            <div className="flex justify-end gap-2">
              <CopyButton label="Beautified" value={data.pretty} />
              <CopyButton label="Minified" value={data.compact} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
