import { useMemo, useState } from 'react';
import { Input } from '@/components/ui/Input';
import { CopyButton, ErrorText } from '@/components/ui/ToolFields';
import { readInteger } from '@/lib/radix';

export function BaseConverter() {
  const [custom, setCustom] = useState(36);
  const [width, setWidth] = useState(16);
  const [field, setField] = useState({ name: 'Decimal', text: '' });
  const bases: Record<string, number> = { Decimal: 10, Binary: 2, Octal: 8, Hexadecimal: 16, Custom: custom };
  const base = bases[field.name];
  const number = useMemo(() => {
    if (!field.text.trim()) return undefined;
    try {
      return readInteger(field.text, base);
    } catch {
      return null;
    }
  }, [field, base]);
  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <h1 className="text-3xl font-bold">Number Base Converter</h1>
      <p className="text-sm text-slate-600">
        Edit any field to convert an integer. Binary, octal and hex accept 0b, 0o and 0x prefixes
        respectively.
      </p>
      <div className="divide-y rounded-lg border bg-white px-4">
        {Object.entries(bases).map(([name, radix]) => {
          const value = field.name === name ? field.text : (number?.toString(radix).toUpperCase() ?? '');
          return (
            <div
              key={name}
              className="grid grid-cols-[1fr_auto] items-center gap-3 py-4 sm:grid-cols-[160px_1fr_auto]"
            >
              <label htmlFor={name} className="col-span-2 text-sm font-medium sm:col-span-1">
                {name} {name !== 'Custom' && <span className="text-slate-500">· {radix}</span>}
              </label>
              <div className="flex min-w-0 gap-2">
                {name === 'Custom' && (
                  <select
                    aria-label="Custom base"
                    value={custom}
                    className="rounded-md border px-2 text-sm"
                    onChange={(e) => setCustom(Number(e.target.value))}
                  >
                    {Array.from({ length: 35 }, (_, i) => (
                      <option key={i}>{i + 2}</option>
                    ))}
                  </select>
                )}
                <Input
                  className="min-w-0 font-mono"
                  id={name}
                  maxLength={4096}
                  value={value}
                  onChange={(e) => setField({ name, text: e.target.value })}
                />
              </div>
              <CopyButton value={value} />
            </div>
          );
        })}
      </div>
      {number === null && <ErrorText message={'Invalid base ' + base + ' integer'} />}
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <label>
          Two’s complement{' '}
          <select
            value={width}
            className="ml-2 rounded-md border bg-white p-2"
            onChange={(e) => setWidth(Number(e.target.value))}
          >
            {[8, 16, 32, 64].map((n) => (
              <option key={n} value={n}>
                {n} bits
              </option>
            ))}
          </select>
        </label>
        {number != null &&
          (BigInt.asIntN(width, number) !== number ? (
            <span>Outside signed range</span>
          ) : (
            <code>
              {BigInt.asUintN(width, number).toString(2).padStart(width, '0').match(/.{4}/g)?.join(' ')}
            </code>
          ))}
      </div>
    </div>
  );
}
