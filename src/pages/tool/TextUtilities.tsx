import { useMemo, useState } from 'react';
import { Input, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Output, Modes } from '@/components/ui/ToolFields';
import { defaults, transformLines } from '@/lib/lines';

export function TextUtilities() {
  const [input, setInput] = useState('');
  const [options, setOptions] = useState(defaults);
  const result = useMemo(() => transformLines(input, options), [input, options]);
  const fields = {
    split: 'Split on (default newline)',
    find: 'Find text',
    replace: 'Replace with',
    filter: 'Filter text',
    prefix: 'Prefix',
    suffix: 'Suffix',
  };
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold">Text Utilities</h1>
      <div className="space-y-4 rounded-lg border bg-white p-4 text-sm">
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {(Object.keys(fields) as (keyof typeof fields)[]).map((key) => (
            <label key={key}>
              {fields[key]}
              <Input
                className="mt-1"
                value={options[key]}
                onChange={(e) => setOptions({ ...options, [key]: e.target.value })}
              />
            </label>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-4">
          {(['trim', 'blanks', 'unique', 'exclude'] as const).map((key, i) => (
            <label key={key} className="flex items-center gap-2">
              <input
                type="checkbox"
                className="size-4 accent-slate-900"
                checked={options[key]}
                onChange={() => setOptions({ ...options, [key]: !options[key] })}
              />
              {['Trim', 'Remove blanks', 'Deduplicate', 'Exclude filter matches'][i]}
            </label>
          ))}
          {(['order', 'casing'] as const).map((key) => (
            <select
              key={key}
              aria-label={key}
              className="rounded-md border p-2"
              value={options[key]}
              onChange={(e) => setOptions({ ...options, [key]: e.target.value })}
            >
              {(key === 'order'
                ? ['Original', 'A–Z', 'Z–A', 'Numeric', 'Reverse']
                : ['Unchanged', 'UPPERCASE', 'lowercase']
              ).map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          ))}
          <Button className="ml-auto" onClick={() => setOptions(defaults)}>
            Reset options
          </Button>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Modes
          names={['Lines', 'Join', 'SQL IN', 'JSON array']}
          value={options.format}
          onChange={(format) => setOptions({ ...options, format })}
        />
        {options.format === 'Join' && (
          <label className="flex items-center gap-2 text-sm">
            Delimiter
            <Input
              className="w-32"
              value={options.delimiter}
              onChange={(e) => setOptions({ ...options, delimiter: e.target.value })}
            />
          </label>
        )}
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <label className="space-y-2 text-sm font-medium">
          <span className="flex h-7 items-center">Input</span>
          <Textarea
            rows={20}
            className="font-mono"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste a list of IDs, names or lines of text"
          />
        </label>
        <Output title={'Output · ' + result.count + ' items'} value={result.value} rows={20} />
      </div>
    </div>
  );
}
