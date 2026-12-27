import { useMemo, useState } from 'react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { CopyButton, ErrorText } from '@/components/ui/ToolFields';
import { decodeSnowflake, presets, type Layout } from '@/lib/snowflake';

const labels = { time: 'Timestamp', region: 'Datacenter', worker: 'Worker', sequence: 'Sequence' };
const keys = Object.keys(labels) as (keyof typeof labels)[];
const colors = [
  'bg-blue-100 text-blue-900',
  'bg-green-100 text-green-900',
  'bg-amber-100 text-amber-900',
  'bg-violet-100 text-violet-900',
];

export function Snowflake() {
  const [input, setInput] = useState('');
  const [layout, setLayout] = useState<Layout>(presets.Twitter);
  const fields =
    layout.epoch === presets.Discord.epoch && layout.region === '5' && layout.worker === '5'
      ? { ...labels, region: 'Worker', worker: 'Process' }
      : labels;
  const { data, error } = useMemo(() => {
    if (!input.trim()) return {};
    try {
      return { data: decodeSnowflake(input, layout) };
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'Invalid ID' };
    }
  }, [input, layout]);
  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <h1 className="text-3xl font-bold">Snowflake ID Parser</h1>
      <div className="flex gap-2">
        <Input
          aria-label="Snowflake ID"
          className="min-w-0 font-mono"
          inputMode="numeric"
          placeholder="Paste a decimal Snowflake ID"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <Button onClick={() => setInput('1750000000123456789')}>Example</Button>
      </div>
      <section className="space-y-4 rounded-xl border bg-white p-4 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          Layout
          {Object.entries(presets).map(([name, preset]) => {
            const selected = Object.keys(preset).every(
              (key) => preset[key as keyof Layout] === layout[key as keyof Layout],
            );
            return (
              <Button
                key={name}
                aria-pressed={selected}
                variant={selected ? 'primary' : 'outline'}
                onClick={() => setLayout(preset)}
              >
                {name}
              </Button>
            );
          })}
          <span className="text-slate-500">Edit any field to customize.</span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
          <label className="col-span-2">
            Epoch (ms)
            <Input
              className="mt-1 font-mono"
              value={layout.epoch}
              onChange={(e) => setLayout({ ...layout, epoch: e.target.value })}
            />
          </label>
          {keys.map((key) => (
            <label key={key}>
              {fields[key]} bits
              <Input
                className="mt-1"
                type="number"
                min="0"
                max="64"
                value={layout[key]}
                onChange={(e) => setLayout({ ...layout, [key]: e.target.value })}
              />
            </label>
          ))}
        </div>
        <p className="text-slate-500">
          Bits run from most to least significant. Set an unused field to zero. The epoch and layout must
          match the ID generator. Discord uses worker and process IDs for the two middle fields.
        </p>
      </section>
      <ErrorText message={error} />
      {data && (
        <>
          <section className="space-y-4 rounded-xl border bg-white p-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Bit layout · {data.binary.length} bits</h2>
              <CopyButton value={data.binary} />
            </div>
            <code className="block text-sm leading-7 break-all">
              {data.parts.map((part, i) => (
                <span className={colors[i] + ' py-1'} key={i}>
                  {part.rawBits}
                </span>
              ))}
            </code>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {data.parts.map(
                (part, i) =>
                  part.width > 0 && (
                    <div key={i} className={'rounded-lg p-3 text-sm ' + colors[i]}>
                      {fields[keys[i]]}
                      {i === 0 ? ' offset (ms)' : ''}
                      <div className="font-mono text-base font-semibold break-all">{part.number}</div>
                    </div>
                  ),
              )}
            </div>
          </section>
          <dl className="divide-y rounded-xl border bg-white px-4">
            {Object.entries({
              'Unix milliseconds': data.ms,
              UTC: data.utc,
              Local: data.local,
              Beijing: data.beijing,
            }).map(([label, value]) => (
              <div className="flex flex-wrap items-center gap-2 py-3 text-sm" key={label}>
                <dt className="w-40 text-slate-500">{label}</dt>
                <dd className="mr-auto font-mono break-all">{value}</dd>
                <CopyButton value={value} />
              </div>
            ))}
          </dl>
        </>
      )}
    </div>
  );
}
