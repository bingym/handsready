import { useEffect, useRef, useState } from 'react';
import { Button } from './ui/Button';
import { Textarea } from './ui/Input';
import { ErrorText, Output } from './ui/ToolFields';
import { toast } from '@/lib/toast';
import { download } from '@/lib/download';

type Props = {
  from: string;
  filename?: string;
  to: string;
  input: string;
  output?: string;
  error?: string;
  onInput: (s: string) => void;
  example: string;
};
export function ConversionEditor({ from, to, filename, input, output = '', error, onInput, example }: Props) {
  const picker = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const request = useRef(0);
  useEffect(
    () => () => {
      request.current++;
    },
    [],
  );
  async function read(file?: File) {
    if (!file) return;
    const id = ++request.current;
    try {
      const text = await file.text();
      if (id === request.current) onInput(text);
    } catch {
      toast.error('Could not read this file');
    }
  }
  function change(value: string) {
    request.current++;
    onInput(value);
  }
  return (
    <>
      <div className="flex flex-wrap gap-2">
        <input
          type="file"
          hidden
          ref={picker}
          accept={
            from === 'cURL'
              ? '.txt,.sh,.curl'
              : from === 'CSV'
                ? '.csv,.tsv,.txt'
                : from === 'YAML'
                  ? '.yaml,.yml'
                  : '.json,.txt'
          }
          onChange={(e) => {
            read(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        <Button onClick={() => picker.current?.click()}>Open file</Button>
        <Button onClick={() => change(example)}>Example</Button>
        <Button disabled={!input} onClick={() => change('')}>
          Clear
        </Button>
        <Button
          variant="primary"
          className="sm:ml-auto"
          disabled={!output}
          onClick={() =>
            download(
              new Blob([to === 'CSV' || to === 'TSV' ? '\uFEFF' : '', output], {
                type: 'text/plain;charset=utf-8',
              }),
              filename ?? 'converted.' + to.toLowerCase(),
            )
          }
        >
          Download {to}
        </Button>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div
          className="relative min-w-0 space-y-2"
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            read(e.dataTransfer.files[0]);
          }}
        >
          <label htmlFor="conversion-input" className="flex h-7 items-center text-sm font-medium">
            {from} input
          </label>
          <Textarea
            id="conversion-input"
            rows={16}
            className="font-mono"
            value={input}
            onChange={(e) => change(e.target.value)}
            spellCheck={false}
            placeholder={'Paste ' + from + ' or drop a file here'}
          />
          {drag && (
            <div className="pointer-events-none absolute inset-0 grid place-items-center rounded-lg border-2 border-dashed bg-slate-100/95">
              Drop file here
            </div>
          )}
          <ErrorText message={error} />
        </div>
        <Output title={to + ' output'} value={output} rows={16} />
      </div>
    </>
  );
}
