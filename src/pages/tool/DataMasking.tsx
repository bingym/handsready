import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { MobileOptions, CopyButton, ErrorText, Modes } from '@/components/ui/ToolFields';
import { rules, type Rule, type MaskOptions } from '@/lib/mask';
import { download } from '@/lib/download';

const all = Object.keys(rules) as Rule[];
const sample = JSON.stringify(
  {
    name: 'Alex',
    email: 'alex@example.com',
    phone: '13800000000',
    status: 'active',
    profile: { token: 'example-value' },
  },
  null,
  2,
);
type Result = { count: number; output: string };
export function DataMasking() {
  const [input, setInput] = useState('');
  const [options, setOptions] = useState<MaskOptions>({
    mode: 'JSON',
    enabled: all,
    fields: '',
    pattern: '',
  });
  const [result, setResult] = useState<Result>();
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const stop = useRef<() => void>(() => {});
  useEffect(() => () => stop.current(), []);
  function reset() {
    stop.current();
    setBusy(false);
    setChecked(false);
    setResult(undefined);
    setError('');
  }
  function update(patch: Partial<MaskOptions>) {
    reset();
    setOptions({ ...options, ...patch });
  }
  function run() {
    reset();
    const worker = new Worker(new URL('../../workers/mask.worker.ts', import.meta.url), { type: 'module' });
    setBusy(true);
    const timeout = setTimeout(() => fail('Masking timed out. Try a simpler pattern or less text.'), 3000);
    stop.current = () => {
      clearTimeout(timeout);
      worker.terminate();
    };
    function fail(message: string) {
      reset();
      setError(message);
    }
    worker.onerror = () => fail('Could not run masking.');
    worker.onmessage = ({ data }) => {
      if (data.error) {
        fail(data.error);
        return;
      }
      stop.current();
      setBusy(false);
      setResult(data);
    };
    worker.postMessage({ input, options });
  }
  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <Modes names={['JSON', 'Text'] as const} value={options.mode} onChange={(mode) => update({ mode })} />
        <Button
          onClick={() => {
            reset();
            setInput(options.mode === 'JSON' ? sample : 'Contact alex@example.com from 192.0.2.5');
          }}
        >
          Example
        </Button>
        <Button
          onClick={() => {
            reset();
            setInput('');
          }}
        >
          Clear
        </Button>
      </div>
      <MobileOptions label={'Masking rules · ' + options.enabled.length + ' enabled'}>
        <div className="flex flex-wrap gap-x-4 gap-y-2">
          {all.map((key) => (
            <label key={key} className="flex items-center gap-2">
              <input
                type="checkbox"
                className="accent-slate-900"
                checked={options.enabled.includes(key)}
                onChange={(e) =>
                  update({
                    enabled: e.target.checked
                      ? [...options.enabled, key]
                      : options.enabled.filter((k) => k !== key),
                  })
                }
              />
              {rules[key]}
            </label>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label>
            Additional fields
            <Input
              className="mt-1"
              value={options.fields}
              placeholder="userId, address"
              onChange={(e) => update({ fields: e.target.value })}
            />
          </label>
          <label>
            Custom regex
            <Input
              className="mt-1 font-mono"
              value={options.pattern}
              spellCheck={false}
              placeholder="Order-\d+"
              onChange={(e) => update({ pattern: e.target.value })}
            />
          </label>
        </div>
      </MobileOptions>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-3">
          <label className="block text-sm font-medium">
            Original {options.mode}
            <Textarea
              className="mt-2 font-mono"
              spellCheck={false}
              rows={14}
              value={input}
              onChange={(e) => {
                reset();
                setInput(e.target.value);
              }}
              placeholder="Paste data here. Processing stays in this tab."
            />
          </label>
          <Button variant="primary" disabled={!input || busy} onClick={run}>
            {busy ? 'Masking…' : 'Mask data'}
          </Button>
          <ErrorText message={error} />
        </div>
        <div className="space-y-3">
          <label className="block text-sm font-medium">
            Review output {result && '· ' + result.count + ' replacements'}
            <Textarea
              aria-label="Review output"
              spellCheck={false}
              rows={14}
              className="mt-2 font-mono"
              disabled={!result}
              value={result?.output ?? ''}
              onChange={(e) => {
                if (result) setResult({ ...result, output: e.target.value });
                setChecked(false);
              }}
              placeholder="Check and edit the masked data before copying."
            />
          </label>
          <p className="text-sm text-slate-600">
            Rules can miss sensitive data or mask harmless IDs. JSON keys are preserved. Check names, free
            text and nested data.
          </p>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              disabled={!result?.output}
              checked={checked}
              onChange={(e) => setChecked(e.target.checked)}
            />
            I reviewed the output
          </label>
          <div className="flex gap-2">
            <CopyButton value={checked && result ? result.output : ''} />
            <Button
              disabled={!checked || !result}
              onClick={() =>
                result &&
                download(new Blob([result.output]), options.mode === 'JSON' ? 'masked.json' : 'masked.txt')
              }
            >
              Download
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
